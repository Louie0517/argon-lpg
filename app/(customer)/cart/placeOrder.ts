"use server";

import type { ResultSetHeader, RowDataPacket } from "mysql2/promise";
import { revalidatePath } from "next/cache";
import { MAX_CART_QUANTITY } from "@/lib/cart";
import { getCustomerAccount } from "@/lib/customer/orders";
import { transaction } from "@/lib/db/transaction";

type CheckoutResult = { ok: true; reference: string } | { ok: false; message: string };
type Item = { id: number; quantity: number; price: number };
type Stock = RowDataPacket & { id: number; product_id: number; name: string; price: string; on_hand_qty: number; reserved_qty: number };

class CheckoutError extends Error {}

export async function placeOrder(form: FormData): Promise<CheckoutResult> {
  const text = (key: string) => {
    const value = form.get(key);
    return typeof value === "string" ? value.trim() : "";
  };
  const reference = text("reference");
  const branchId = Number(text("branch"));
  const recipient = text("recipient");
  const address = text("address");
  const phone = text("phone");
  if (!/^ARG-[A-F0-9]{24}$/.test(reference) || !Number.isSafeInteger(branchId) || branchId <= 0 || branchId > 2147483647 ||
      !recipient || recipient.length > 150 || !address || address.length > 255 || !/^[+\d][\d ().-]{6,19}$/.test(phone)) {
    return { ok: false, message: "Check the branch and delivery details before placing your order." };
  }

  let items: Item[];
  try {
    const raw = text("items");
    if (raw.length > 8000) throw new Error();
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed) || parsed.length < 1 || parsed.length > 50 ||
        parsed.some((item) => !item || !Number.isInteger(item.id) || item.id <= 0 || item.id > 2147483647 ||
          !Number.isInteger(item.quantity) || item.quantity < 1 || item.quantity > MAX_CART_QUANTITY ||
          !Number.isSafeInteger(item.price) || item.price <= 0) ||
        new Set(parsed.map((item) => item.id)).size !== parsed.length) throw new Error();
    items = parsed;
  } catch {
    return { ok: false, message: "Your cart could not be read. Reload the cart and try again." };
  }

  try {
    const account = await getCustomerAccount();
    if (!account) return { ok: false, message: "Sign in with your registered customer account to order." };

    await transaction(async (conn) => {
      // Serialize retries for this customer before checking the unique reference.
      const [[customer]] = await conn.execute<RowDataPacket[]>(
        "SELECT id FROM users WHERE id = ? AND role = 'CUSTOMER' FOR UPDATE", [account.id],
      );
      if (!customer) throw new CheckoutError("Sign in with your registered customer account to order.");
      const [[existing]] = await conn.execute<(RowDataPacket & {
        id: number; customer_id: number; branch_id: number; recipient_name: string; delivery_address: string; phone_number: string;
      })[]>(
        "SELECT id, customer_id, branch_id, recipient_name, delivery_address, phone_number FROM orders WHERE order_reference = ?", [reference],
      );
      if (existing) {
        if (existing.customer_id !== account.id) throw new CheckoutError("Reload the cart to generate a new order reference.");
        const [savedItems] = await conn.execute<(RowDataPacket & { product_id: number; quantity: number; unit_price: string })[]>(
          "SELECT product_id, quantity, unit_price FROM order_items WHERE order_id = ?", [existing.id],
        );
        const matches = existing.branch_id === branchId && existing.recipient_name === recipient &&
          existing.delivery_address === address && existing.phone_number === phone && savedItems.length === items.length &&
          savedItems.every((row) => items.some((item) => item.id === row.product_id && item.quantity === row.quantity &&
            item.price === Math.round(Number(row.unit_price) * 100)));
        if (matches) return;
        throw new CheckoutError("An order was already placed with this reference. Check My Orders before starting a new order.");
      }

      const [[branch]] = await conn.execute<RowDataPacket[]>(
        "SELECT id FROM branch WHERE id = ? AND is_active = 1 FOR UPDATE", [branchId],
      );
      if (!branch) throw new CheckoutError("This branch is unavailable. Choose another branch.");

      const ids = items.map((item) => item.id);
      const [stock] = await conn.execute<Stock[]>(
        `SELECT i.id, i.product_id, p.name, p.price, i.on_hand_qty, i.reserved_qty
         FROM inventory i JOIN products p ON p.id = i.product_id
         WHERE i.branch_id = ? AND p.is_active = 1 AND p.price > 0
           AND i.product_id IN (${ids.map(() => "?").join(", ")})
         ORDER BY i.product_id FOR UPDATE`,
        [branchId, ...ids],
      );
      const quantities = new Map(items.map((item) => [item.id, item]));
      if (stock.length !== items.length) throw new CheckoutError("The selected branch does not carry every item in your cart.");
      let cents = 0;
      for (const row of stock) {
        const { quantity, price } = quantities.get(row.product_id)!;
        if (quantity > row.on_hand_qty - row.reserved_qty || quantity + row.reserved_qty > 2147483647) {
          throw new CheckoutError(`The branch has insufficient stock for ${row.name}. Adjust your cart or choose another branch.`);
        }
        const currentPrice = Math.round(Number(row.price) * 100);
        if (price !== currentPrice) throw new CheckoutError(`The price of ${row.name} changed. Refresh your cart and review the new total.`);
        cents += currentPrice * quantity;
      }
      if (!Number.isSafeInteger(cents) || cents > 9999999999) throw new CheckoutError("The total exceeds the order limit.");

      const [order] = await conn.execute<ResultSetHeader>(
        "INSERT INTO orders (order_reference, customer_id, branch_id, status, recipient_name, delivery_address, phone_number, delivery_fee, total_amount) VALUES (?, ?, ?, 'PENDINGS', ?, ?, ?, 0, ?)",
        [reference, account.id, branchId, recipient, address, phone, (cents / 100).toFixed(2)],
      );
      for (const row of stock) {
        const { quantity } = quantities.get(row.product_id)!;
        await conn.execute("INSERT INTO order_items (order_id, product_id, quantity, unit_price) VALUES (?, ?, ?, ?)", [order.insertId, row.product_id, quantity, row.price]);
        await conn.execute("UPDATE inventory SET reserved_qty = reserved_qty + ? WHERE id = ?", [quantity, row.id]);
        await conn.execute(
          "INSERT INTO inventory_flow (inventory_id, order_id, changed_by, flow_type, reserved_change) VALUES (?, ?, ?, 'RESERVE', ?)",
          [row.id, order.insertId, account.id, quantity],
        );
      }
      await conn.execute("INSERT INTO order_status_history (order_id, new_status, changed_by) VALUES (?, 'PENDING', ?)", [order.insertId, account.id]);
    });
  } catch (error) {
    if (error instanceof CheckoutError) return { ok: false, message: error.message };
    const code =
      error instanceof Error && "code" in error && typeof error.code === "string"
        ? error.code
        : "UNKNOWN";
    console.error("Checkout transaction failed", code);
    return { ok: false, message: "The order could not be placed. Try again." };
  }

  for (const path of ["/my-orders", "/track-orders", "/admin/orders", "/admin/inventory", "/admin/dashboard"]) revalidatePath(path);
  return { ok: true, reference };
}
