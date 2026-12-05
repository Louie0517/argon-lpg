import "server-only";
import type { RowDataPacket } from "mysql2";
import { db } from "../db";

interface DashboardRevenueRow extends RowDataPacket {
    weekly_revenue_total: string;
    monthly_revenue_total: string;
    yearly_revenue_total: string;
}

interface DashboardOrderStatusRow extends RowDataPacket {
    status: string,
    total: number,
    placed_today: number,
}

interface DailyOrderRow extends RowDataPacket {
    day: string;
    total: number;
}

interface MonthlyOrderValueRow extends RowDataPacket {
    month: string;
    amount: string;
}

interface DeliveryRow extends RowDataPacket {
    due_today: number,
    overdue: number,
}

interface BranchShortageRow extends RowDataPacket {
    branch_id: number,
    branch: string,
    out_of_stock: number,
}

interface InquiryRow extends RowDataPacket {
    unanswered: number,
    oldest_wait_minutes: number | null,
}

interface BestSellerRow extends RowDataPacket {
    id: number;
    name: string;
    sku: string;
    image_path: string | null;
    units: string;
}

interface CatalogSummaryRow extends RowDataPacket {
    total: number;
    published: number;
}

export async function getRevenueTotalsReport({
  weekStart,
  nextWeekStart,
  monthStart,
  nextMonthStart,
  yearStart,
  nextYearStart,
}: {
  weekStart: string;
  nextWeekStart: string;
  monthStart: string;
  nextMonthStart: string;
  yearStart: string;
  nextYearStart: string;
}) {
  const [rows] = await db.execute<DashboardRevenueRow[]>(
    `SELECT
       COALESCE(SUM(CASE
         WHEN created_at >= ? AND created_at < ? THEN total_amount
       END), 0) AS weekly_revenue_total,
       COALESCE(SUM(CASE
         WHEN created_at >= ? AND created_at < ? THEN total_amount
       END), 0) AS monthly_revenue_total,
       COALESCE(SUM(CASE
         WHEN created_at >= ? AND created_at < ? THEN total_amount
       END), 0) AS yearly_revenue_total
     FROM orders
     WHERE created_at >= LEAST(?, ?, ?)
       AND created_at < GREATEST(?, ?, ?)`,
    [
      weekStart, nextWeekStart,
      monthStart, nextMonthStart,
      yearStart, nextYearStart,
      weekStart, monthStart, yearStart,
      nextWeekStart, nextMonthStart, nextYearStart,
    ],
  );

  return rows[0];
}

export async function getOrderStatusReport(todayStart:string, tomorrowStart:string) {
    const [rows] = await db.execute<DashboardOrderStatusRow[]>(
    `SELECT status,
            COUNT(*) AS total,
            COUNT(CASE WHEN created_at >= ? AND created_at < ? THEN 1 END)
              AS placed_today
     FROM orders
     GROUP BY status
     ORDER BY status`,
    [todayStart, tomorrowStart],
  );

  return rows;
}

export async function getDeliveryReport(today:string, tomorrow:string) {
    const [rows] = await db.execute<DeliveryRow[]>(
        `SELECT 
        COUNT(CASE WHEN delivery_date >= ? THEN 1 END) AS due_today,
        COUNT(CASE WHEN delivery_date < ? THEN 1 END) AS overdue
        FROM orders
        WHERE status IN (?, ?)
        AND delivery_date < ?
        `,
        [today, tomorrow, "CONFIRMED", "OUT_OF_DELIVERY", tomorrow],
    );
    return rows;
}

export async function getBranchShortageReport() {
    const [rows] = await db.execute<BranchShortageRow[]>(
    `SELECT b.id AS branch_id,
            b.name AS branch,
            COUNT(CASE WHEN i.on_hand_qty <= i.reserved_qty THEN 1 END) AS out_of_stock
     FROM branch AS b
     LEFT JOIN inventory AS i ON i.branch_id = b.id
     GROUP BY b.id, b.name
     ORDER BY b.name, b.id`,
  );
  return rows;
}

export async function getInquiryReport(asOf:string) {
    const [rows] = await db.execute<InquiryRow[]>(
    `SELECT COUNT(*) AS unanswered,
            TIMESTAMPDIFF(MINUTE, MIN(created_at), ?) AS oldest_wait_minutes
     FROM inquiries
     WHERE status IN ('NEW', 'IN_REVIEW')`,
    [asOf],
  );

  return rows[0];
}

async function getBestSellers() {
    const [rows] = await db.execute<BestSellerRow[]>(
        `SELECT p.id, p.name, p.sku, p.image_path, SUM(oi.quantity) AS units
         FROM orders AS o
         JOIN order_items AS oi ON oi.order_id = o.id
         JOIN products AS p ON p.id = oi.product_id
         WHERE o.status = 'COMPLETED'
         GROUP BY p.id, p.name, p.sku, p.image_path
         HAVING SUM(oi.quantity) > 0
         ORDER BY units DESC, p.name, p.id
         LIMIT 5`,
    );
    return rows;
}

async function getCatalogSummary() {
    const [rows] = await db.execute<CatalogSummaryRow[]>(
        "SELECT COUNT(*) AS total, COUNT(CASE WHEN is_active = 1 THEN 1 END) AS published FROM products",
    );
    return rows[0];
}

export async function getDashboardData({
    trendStart,
    monthlyTrendStart,
    customerStart,
    todayStart,
    tomorrowStart,
    asOf,
    revenuePeriods,
} : {
    trendStart: string;
    monthlyTrendStart: string;
    customerStart: string;
    todayStart: string,
    tomorrowStart: string,
    asOf: string,
    revenuePeriods: Parameters<typeof getRevenueTotalsReport>[0];
}) {
    const [orders, revenue, shortages, inquiries, [dailyOrders], bestSellers, catalog, [monthlyOrderValue], [dailyCompletions], [dailyOpenInquiries], [[customerVolume]]] = await Promise.all([
        getOrderStatusReport(todayStart, tomorrowStart),
        getRevenueTotalsReport(revenuePeriods),
        getBranchShortageReport(),
        getInquiryReport(asOf),
        db.execute<DailyOrderRow[]>(
            `SELECT DATE_FORMAT(created_at, '%Y-%m-%d') AS day, COUNT(*) AS total
             FROM orders
             WHERE created_at >= ? AND created_at < ?
             GROUP BY day
             ORDER BY day`,
            [trendStart, tomorrowStart],
        ),
        getBestSellers(),
        getCatalogSummary(),
        db.execute<MonthlyOrderValueRow[]>(
            `SELECT DATE_FORMAT(created_at, '%Y-%m') AS month, SUM(total_amount) AS amount
             FROM orders
             WHERE created_at >= ? AND created_at < ?
             GROUP BY month
             ORDER BY month`,
            [monthlyTrendStart, tomorrowStart],
        ),
        db.execute<DailyOrderRow[]>(
            `SELECT DATE_FORMAT(created_at, '%Y-%m-%d') AS day, COUNT(*) AS total
             FROM order_status_history
             WHERE new_status = 'COMPLETED' AND created_at >= ? AND created_at < ?
             GROUP BY day`,
            [trendStart, tomorrowStart],
        ),
        db.execute<DailyOrderRow[]>(
            `SELECT DATE_FORMAT(created_at, '%Y-%m-%d') AS day, COUNT(*) AS total
             FROM inquiries
             WHERE status IN ('NEW', 'IN_REVIEW') AND created_at >= ? AND created_at < ?
             GROUP BY day`,
            [trendStart, tomorrowStart],
        ),
        db.execute<(RowDataPacket & { active: number; total: number })[]>(
            `SELECT COUNT(recent.customer_id) AS active, COUNT(*) AS total
             FROM users AS u
             LEFT JOIN (
                 SELECT DISTINCT customer_id
                 FROM orders
                 WHERE created_at >= ? AND created_at < ?
             ) AS recent ON recent.customer_id = u.id
             WHERE u.role = 'CUSTOMER'`,
            [customerStart, tomorrowStart],
        ),
    ]);

    return { orders, revenue, shortages, inquiries, dailyOrders, bestSellers, catalog, monthlyOrderValue, dailyCompletions, dailyOpenInquiries, customerVolume };
}
