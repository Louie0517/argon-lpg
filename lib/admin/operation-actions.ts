"use server";

import { randomUUID } from "node:crypto";
import type { ResultSetHeader, RowDataPacket } from "mysql2/promise";
import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth/admin";
import { db } from "@/lib/db";
import { transaction } from "@/lib/db/transaction";
import { orderSteps } from "@/lib/order-status";

type Result = { ok: boolean; message: string } | null;

class OperationError extends Error {}

function field(form: FormData, key: string) {
  const value = form.get(key);
  return typeof value === "string" ? value.trim() : "";
}

function integer(form: FormData, key: string, min = 1) {
  const raw = field(form, key);
  const value = Number(raw);
  if (!/^-?\d+$/.test(raw) || !Number.isSafeInteger(value) || value < min || value > 2147483647) {
    throw new OperationError("Enter valid whole numbers and select an existing record.");
  }
  return value;
}

async function run(work: (admin: string) => Promise<void>, paths: string[], message: string): Promise<Result> {
  const session = await requireAdmin();
  try {
    await work(session.databaseUserId!);
  } catch (error) {
    if (error instanceof OperationError) return { ok: false, message: error.message };
    console.error("Admin operation failed", error);
    return { ok: false, message: "The change could not be saved. Try again." };
  }
  for (const path of paths) revalidatePath(path);
  revalidatePath("/admin/dashboard");
  return { ok: true, message };
}

export async function addBranch(_previous: Result, form: FormData) {
  return run(async () => {
    const [name, address, city, lat, lng] = ["name", "address", "city", "lat", "lng"].map((key) => field(form, key));
    const phone = field(form, "phone");
    const hours = field(form, "hours");
    if (!name || name.length > 150 || !address || address.length > 255 || !city || city.length > 100 ||
        ![lat, lng].every((value) => /^-?\d{1,3}(\.\d{1,6})?$/.test(value)) || Math.abs(Number(lat)) > 90 || Math.abs(Number(lng)) > 180) {
      throw new OperationError("Enter a branch name, street address, city, and valid coordinates.");
    }
    if (phone.length > 20 || (phone && !/^[+\d][\d ().-]{6,19}$/.test(phone)) || hours.length > 150) {
      throw new OperationError("Enter a valid phone number and opening hours of up to 150 characters.");
    }
    await db.execute(
      "INSERT INTO branch (name, street_address, city, latitude, longitude, phone_number, opening_hours, is_active) VALUES (?, ?, ?, ?, ?, ?, ?, 1)",
      [name, address, city, lat, lng, phone || null, hours || null],
    );
  }, ["/admin/inventory", "/admin/orders"], "Branch added.");
}

export async function adjustStock(_previous: Result, form: FormData) {
  return run(async (admin) => {
    const branch = integer(form, "branch");
    const product = integer(form, "product");
    const delta = integer(form, "delta", -2147483647);
    const reason = field(form, "reason");
    if (!delta || !reason || reason.length > 255) throw new OperationError("Enter a nonzero adjustment and a reason.");
    await transaction(async (conn) => {
      await conn.execute(
        "INSERT INTO inventory (branch_id, product_id) VALUES (?, ?) ON DUPLICATE KEY UPDATE id = id", [branch, product],
      );
      const [[row]] = await conn.execute<(RowDataPacket & { id: number; on_hand_qty: number; reserved_qty: number })[]>(
        "SELECT id, on_hand_qty, reserved_qty FROM inventory WHERE branch_id = ? AND product_id = ? FOR UPDATE", [branch, product],
      );
      const next = row.on_hand_qty + delta;
      if (next < row.reserved_qty || next < 0 || next > 4294967295) throw new OperationError("Stock cannot go below reserved units or exceed the inventory limit.");
      await conn.execute("UPDATE inventory SET on_hand_qty = ? WHERE id = ?", [next, row.id]);
      await conn.execute(
        "INSERT INTO inventory_flow (inventory_id, changed_by, flow_type, on_hand_change, reason) VALUES (?, ?, ?, ?, ?)",
        [row.id, admin, delta > 0 ? "RECEIVE" : "ADJUST", delta, reason],
      );
    });
  }, ["/admin/inventory", "/admin/orders"], "Stock updated.");
}

export async function createOrder(_previous: Result, form: FormData) {
  return run(async (admin) => {
    const customerId = integer(form, "customer");
    const inventoryId = integer(form, "stock");
    const quantity = integer(form, "quantity");
    const address = field(form, "address");
    const phone = field(form, "phone");
    const fee = field(form, "fee");
    if (address.length > 255 || phone.length > 20 || !/^\d{1,8}(\.\d{1,2})?$/.test(fee)) {
      throw new OperationError("Enter a valid delivery address, phone number, and fee.");
    }

    await transaction(async (conn) => {
      const [[customer]] = await conn.execute<(RowDataPacket & { full_name: string; customer_address: string | null; phone_number: string | null })[]>(
        "SELECT full_name, customer_address, phone_number FROM users WHERE id = ? AND role = 'CUSTOMER'", [customerId],
      );
      if (!customer) throw new OperationError("Choose a registered customer.");
      const deliveryAddress = address || customer.customer_address?.trim();
      const deliveryPhone = phone || customer.phone_number?.trim();
      if (!deliveryAddress || !deliveryPhone || !/^[+\d][\d ().-]{6,19}$/.test(deliveryPhone)) {
        throw new OperationError("Enter a delivery address and valid phone number.");
      }

      const [[stock]] = await conn.execute<(RowDataPacket & { branch_id: number; product_id: number; on_hand_qty: number; reserved_qty: number; price: string })[]>(
        "SELECT i.branch_id, i.product_id, i.on_hand_qty, i.reserved_qty, p.price FROM inventory i JOIN products p ON p.id = i.product_id JOIN branch b ON b.id = i.branch_id WHERE i.id = ? AND p.is_active = 1 AND p.price > 0 AND b.is_active = 1 FOR UPDATE",
        [inventoryId],
      );
      if (!stock || quantity > stock.on_hand_qty - stock.reserved_qty || quantity + stock.reserved_qty > 2147483647) {
        throw new OperationError("There is insufficient available stock for this order.");
      }
      const cents = Math.round(Number(stock.price) * 100) * quantity + Math.round(Number(fee) * 100);
      if (!Number.isSafeInteger(cents) || cents > 9999999999) throw new OperationError("The total exceeds the order limit.");
      const reference = "ARG-" + randomUUID().replaceAll("-", "").slice(0, 24).toUpperCase();
      const [order] = await conn.execute<ResultSetHeader>(
        "INSERT INTO orders (order_reference, customer_id, branch_id, status, recipient_name, delivery_address, phone_number, delivery_fee, total_amount) VALUES (?, ?, ?, 'PENDINGS', ?, ?, ?, ?, ?)",
        [reference, customerId, stock.branch_id, customer.full_name, deliveryAddress, deliveryPhone, fee, (cents / 100).toFixed(2)],
      );
      await conn.execute("INSERT INTO order_items (order_id, product_id, quantity, unit_price) VALUES (?, ?, ?, ?)", [order.insertId, stock.product_id, quantity, stock.price]);
      await conn.execute("UPDATE inventory SET reserved_qty = reserved_qty + ? WHERE id = ?", [quantity, inventoryId]);
      await conn.execute(
        "INSERT INTO inventory_flow (inventory_id, order_id, changed_by, flow_type, reserved_change) VALUES (?, ?, ?, 'RESERVE', ?)",
        [inventoryId, order.insertId, admin, quantity],
      );
      await conn.execute("INSERT INTO order_status_history (order_id, new_status, changed_by) VALUES (?, 'PENDING', ?)", [order.insertId, admin]);
    });
  }, ["/admin/orders", "/admin/inventory"], "Order recorded and stock reserved.");
}

export async function updateOrderStatus(_previous: Result, form: FormData) {
  return run(async (admin) => {
    const id = integer(form, "id");
    const next = field(form, "status");
    const expected = field(form, "current");
    await transaction(async (conn) => {
      const [[order]] = await conn.execute<(RowDataPacket & { status: keyof typeof orderSteps | null })[]>(
        "SELECT status FROM orders WHERE id = ? FOR UPDATE", [id],
      );
      if (!order || order.status !== expected) throw new OperationError("The order changed. Reload the page and try again.");
      if (!(orderSteps[order.status] as readonly string[]).includes(next)) throw new OperationError("Choose an allowed order status.");

      if (next === "COMPLETED" || next === "CANCELLED") {
        const [reserved] = await conn.execute<(RowDataPacket & { inventory_id: number; quantity: string })[]>(
          "SELECT inventory_id, SUM(reserved_change) AS quantity FROM inventory_flow WHERE order_id = ? GROUP BY inventory_id HAVING SUM(reserved_change) > 0 ORDER BY inventory_id", [id],
        );
        if (next === "COMPLETED") {
          const [[items]] = await conn.execute<(RowDataPacket & { units: string })[]>(
            "SELECT COALESCE(SUM(quantity), 0) AS units FROM order_items WHERE order_id = ?", [id],
          );
          if (!Number(items.units) || Number(items.units) !== reserved.reduce((sum, item) => sum + Number(item.quantity), 0)) {
            throw new OperationError("This order does not have a complete stock reservation.");
          }
        }
        for (const row of reserved) {
          const quantity = Number(row.quantity);
          const onHandChange = next === "COMPLETED" ? -quantity : 0;
          const [result] = await conn.execute<ResultSetHeader>(
            "UPDATE inventory SET on_hand_qty = on_hand_qty + ?, reserved_qty = reserved_qty - ? WHERE id = ? AND reserved_qty >= ? AND on_hand_qty >= reserved_qty",
            [onHandChange, quantity, row.inventory_id, quantity],
          );
          if (!result.affectedRows) throw new OperationError("Stock changed and the order could not be updated.");
          await conn.execute(
            "INSERT INTO inventory_flow (inventory_id, order_id, changed_by, flow_type, on_hand_change, reserved_change) VALUES (?, ?, ?, ?, ?, ?)",
            [row.inventory_id, id, admin, next === "COMPLETED" ? "FULFILL" : "RELEASE", onHandChange, -quantity],
          );
        }
      }
      await conn.execute("UPDATE orders SET status = ? WHERE id = ?", [next, id]);
      await conn.execute("INSERT INTO order_status_history (order_id, old_status, new_status, changed_by) VALUES (?, ?, ?, ?)",
        [id, order.status === "PENDINGS" ? "PENDING" : order.status, next, admin]);
    });
  }, ["/admin/orders", "/admin/inventory", "/my-orders", "/track-orders"], "Order status updated.");
}

export async function updateInquiry(_previous: Result, form: FormData) {
  return run(async () => {
    const id = integer(form, "id");
    const next = field(form, "status");
    const current = field(form, "current");
    if (!["NEW", "IN_REVIEW", "CLOSED"].includes(next)) throw new OperationError("Choose a valid inquiry status.");
    const [result] = await db.execute<ResultSetHeader>("UPDATE inquiries SET status = ? WHERE id = ? AND status = ?", [next, id, current]);
    if (!result.affectedRows) throw new OperationError("This inquiry changed. Reload the page and try again.");
  }, ["/admin/inquiries"], "Inquiry status updated.");
}
