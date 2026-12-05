import "server-only";
import type { RowDataPacket } from "mysql2";
import { auth } from "@/auth";
import { db } from "@/lib/db";

interface Customer extends RowDataPacket {
  id: number;
  full_name: string;
  customer_address: string | null;
  phone_number: string | null;
}

export async function getCustomerAccount() {
  const session = await auth();
  if (!session?.databaseUserId) return null;
  const [[customer]] = await db.execute<Customer[]>(
    "SELECT id, full_name, customer_address, phone_number FROM users WHERE id = ? AND role = 'CUSTOMER'",
    [session.databaseUserId],
  );
  return customer ?? null;
}

export async function getCheckoutBranches() {
  const [rows] = await db.query<(RowDataPacket & {
    id: number; name: string; city: string; productId: number; available: number;
  })[]>(`
    SELECT b.id, b.name, b.city, i.product_id AS productId,
           i.on_hand_qty - i.reserved_qty AS available
    FROM branch b
    JOIN inventory i ON i.branch_id = b.id
    JOIN products p ON p.id = i.product_id
    WHERE b.is_active = 1 AND p.is_active = 1 AND p.price > 0
      AND i.on_hand_qty > i.reserved_qty
    ORDER BY b.name, b.id
  `);

  const branches = new Map<number, {
    id: number; name: string; city: string; stock: Record<number, number>;
  }>();
  for (const { id, name, city, productId, available } of rows) {
    if (!branches.has(id)) branches.set(id, { id, name, city, stock: {} });
    branches.get(id)!.stock[productId] = available;
  }
  return [...branches.values()];
}

interface CustomerOrder extends RowDataPacket {
  id: number;
  order_reference: string;
  status: string | null;
  total_amount: string;
  placed: string;
}

export async function getCustomerOrders(customerId: number, reference: string) {
  const [rows] = await db.execute<CustomerOrder[]>(
    `SELECT id, order_reference, status, total_amount, DATE_FORMAT(created_at, '%b %e, %Y') AS placed
     FROM orders 
     WHERE customer_id = ? ${reference ? "AND order_reference = ?" : ""}
     ORDER BY created_at DESC, id DESC`,
    reference ? [customerId, reference] : [customerId],
  );
  return rows;
}
