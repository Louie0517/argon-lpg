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
  const [rows] = await db.query<(RowDataPacket & { id: number; name: string; city: string })[]>(
    "SELECT id, name, city FROM branch WHERE is_active = 1 ORDER BY name, id",
  );
  return rows.map(({ id, name, city }) => ({ id, name, city }));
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
