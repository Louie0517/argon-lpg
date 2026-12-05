import "server-only";
import type { RowDataPacket } from "mysql2";
import { db } from "@/lib/db";

import type { orderSteps } from "@/lib/order-status";

export async function inventoryData() {
  const [[branches], [products], [stock]] = await Promise.all([
    db.query<(RowDataPacket & { id: number; name: string; street_address: string; city: string; phone_number: string | null; opening_hours: string | null })[]>(
      "SELECT id, name, street_address, city, phone_number, opening_hours FROM branch ORDER BY name, id",
    ),
    db.query<(RowDataPacket & { id: number; name: string; sku: string })[]>("SELECT id, name, sku FROM products ORDER BY name"),
    db.query<(RowDataPacket & { id: number; branch_id: number; product: string; sku: string; on_hand_qty: number; reserved_qty: number })[]>(
      "SELECT i.id, i.branch_id, p.name AS product, p.sku, i.on_hand_qty, i.reserved_qty FROM inventory i JOIN products p ON p.id = i.product_id ORDER BY p.name, p.id",
    ),
  ]);
  return { branches, products, stock };
}

export async function orderData() {
  type Order = RowDataPacket & { id: number; order_reference: string; customer_name: string; placed_day: string; recipient_name: string; delivery_address: string; phone_number: string; total_amount: string; status: keyof typeof orderSteps | null; branch: string };
  const [[orders], [items], [customers], [stock]] = await Promise.all([
    db.query<Order[]>(`
      SELECT o.id, o.order_reference, o.recipient_name, o.delivery_address, o.phone_number, o.total_amount, o.status,
        b.name AS branch, COALESCE(u.full_name, o.recipient_name) AS customer_name,
        DATE_FORMAT(o.created_at, '%Y-%m-%d') AS placed_day
      FROM orders o
      JOIN branch b ON b.id = o.branch_id
      LEFT JOIN users u ON u.id = o.customer_id
      ORDER BY o.created_at DESC, o.id DESC`),
    db.query<(RowDataPacket & { id: number; order_id: number; name: string; quantity: number; unit_price: string })[]>(
      "SELECT oi.id, oi.order_id, p.name, oi.quantity, oi.unit_price FROM order_items oi JOIN products p ON p.id = oi.product_id ORDER BY oi.id",
    ),
    db.query<(RowDataPacket & { id: number; full_name: string; email: string; customer_address: string | null; phone_number: string | null })[]>("SELECT id, full_name, email, customer_address, phone_number FROM users WHERE role = 'CUSTOMER' ORDER BY full_name"),
    db.query<(RowDataPacket & { id: number; label: string })[]>(
      "SELECT i.id, CONCAT(b.name, ' · ', p.name, ' (', p.sku, ') · ', i.on_hand_qty - i.reserved_qty, ' available') AS label FROM inventory i JOIN branch b ON b.id = i.branch_id JOIN products p ON p.id = i.product_id WHERE b.is_active = 1 AND p.is_active = 1 AND p.price > 0 AND i.on_hand_qty > i.reserved_qty ORDER BY b.name, p.name",
    ),
  ]);
  const itemsByOrder = Map.groupBy(items, (item) => item.order_id);
  return { orders: orders.map((order) => ({ ...order, items: (itemsByOrder.get(order.id) ?? []).map((item) => ({ ...item })) })), customers, stock };
}

export async function getInquiries() {
  const [rows] = await db.query<(RowDataPacket & {
    id: number; inquiry_type: string; full_name: string; email: string; phone_number: string; message: string | null;
    topic: string | null; order_reference: string | null; city: string | null; business_name: string | null;
    partnership_interest: string | null; status: string; received: string;
  })[]>(
    "SELECT id, inquiry_type, full_name, email, phone_number, message, topic, order_reference, city, business_name, partnership_interest, status, DATE_FORMAT(created_at, '%b %e, %Y %H:%i') AS received FROM inquiries ORDER BY FIELD(status, 'NEW', 'IN_REVIEW', 'CLOSED'), created_at DESC, id DESC",
  );
  return rows;
}
