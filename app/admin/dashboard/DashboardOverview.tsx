import Image from "next/image";
import type { ReactNode } from "react";
import type { getDashboardData } from "@/lib/admin/dashboard";
import { ActivityColumns, CustomerGauge, MonthlyAreaChart, Ring, Sparkline, TrendChart } from "./Charts";
import type { Point } from "./Charts";
import DashboardMotion, { AnimatedValue } from "./DashboardMotion";
import styles from "./Dashboard.module.css";
import theme from "../AdminTheme.module.css";

type DashboardData = Awaited<ReturnType<typeof getDashboardData>>;
type OrderDay = { key: string; label: string; total: number };

const pesos = new Intl.NumberFormat("en-PH", { style: "currency", currency: "PHP" });

const sampleDailyOrders = [4, 7, 3, 9, 6, 12, 8];
const sampleDailyCompletions = [3, 6, 3, 7, 4, 11, 3];
const sampleMonthlyValue = [50000, 28600, 39100, 35000, 95800];
const sampleOrderStatuses = [
  { status: "COMPLETED", total: 37, placed_today: 3 },
  { status: "CONFIRMED", total: 8, placed_today: 3 },
  { status: "PENDINGS", total: 4, placed_today: 2 },
];
const sampleOrderValue = {
  weekly_revenue_total: "28600",
  monthly_revenue_total: "95800",
  yearly_revenue_total: "248500",
};
const sampleBestSellers = [
  { id: 1, name: "2 kg LPG cylinder", sku: "SAMPLE-02", units: "26", image_path: "/Product-1.png" },
  { id: 2, name: "5 kg LPG cylinder", sku: "SAMPLE-05", units: "14", image_path: "/Product-3.png" },
  { id: 3, name: "2.7 kg compact LPG cylinder", sku: "SAMPLE-27", units: "8", image_path: "/Product-2.png" },
];

const statusLabel = (status: string) => (status === "PENDINGS" ? "Pending" : status === "OUT_OF_DELIVERY" ? "Out for delivery" : status.toLowerCase().replaceAll("_", " "));
const percentOf = (part: number, whole: number) => (whole > 0 ? Math.min(100, (part / whole) * 100) : 0);
const percentChange = (current: number, previous: number) =>
  previous > 0 ? ((current - previous) / previous) * 100 : null;

export default function DashboardOverview({ data, headerDate, days, months, adminName }: {
  data: DashboardData | null;
  headerDate: { day: number; iso: string; monthYear: string };
  days: OrderDay[];
  months: Point[];
  adminName: string;
}) {
  const sampleOrders = data?.orders.length === 0;
  const orders = sampleOrders ? sampleOrderStatuses : data?.orders.toSorted((a, b) => Number(b.total) - Number(a.total)) ?? [];
  const orderValue = sampleOrders ? sampleOrderValue : data?.revenue;
  const activity = sampleOrders ? days.map((day, index) => ({ ...day, total: sampleDailyOrders[index] })) : days;
  const monthlyValue = sampleOrders ? months.map((entry, index) => ({ ...entry, total: sampleMonthlyValue[index] })) : months;
  const completions = days.map((day, index) => ({
    ...day,
    total: sampleOrders ? sampleDailyCompletions[index] : Number(data?.dailyCompletions.find(({ day: key }) => day.key === key)?.total ?? 0),
  }));
  const openInquiriesByDay = days.map((day) => ({
    ...day,
    total: Number(data?.dailyOpenInquiries.find(({ day: key }) => day.key === key)?.total ?? 0),
  }));
  const sampleSales = data?.bestSellers.length === 0;
  const bestSellers = sampleSales ? sampleBestSellers : data?.bestSellers ?? [];
  const total = orders.reduce((sum, order) => sum + Number(order.total), 0);
  const today = orders.reduce((sum, order) => sum + Number(order.placed_today), 0);
  const completed = Number(orders.find((order) => order.status === "COMPLETED")?.total ?? 0);
  const shortages = data?.shortages
    .filter((branch) => branch.out_of_stock > 0)
    .toSorted((a, b) => b.out_of_stock - a.out_of_stock) ?? [];

  const slices = orders.map(({ status, total: value }) => ({
    label: statusLabel(status),
    value: Number(value),
  }));
  const topShortage = Math.max(1, ...shortages.map((branch) => branch.out_of_stock));

  const monthValue = Number(orderValue?.monthly_revenue_total ?? 0);
  const periodValues = [
    { key: "week", label: "This week", total: Number(orderValue?.weekly_revenue_total ?? 0) },
    { key: "month", label: "This month", total: monthValue },
    { key: "year", label: "This year", total: Number(orderValue?.yearly_revenue_total ?? 0) },
  ];

  return (
    <DashboardMotion className={styles.dashboard}>
      <div className={theme.content}>
        <header className={theme.masthead}>
          <div>
            <h1>Operations dashboard</h1>
            <p>Welcome back, {adminName}.</p>
          </div>
          <time dateTime={headerDate.iso} className={styles.headerDate}>
            <span className={`${styles.headerDay} ${theme.gradientText}`}>{headerDate.day}</span>
            <span>{headerDate.monthYear}</span>
          </time>
        </header>

        {data && orderValue ? (
          <>
            {sampleOrders && (
              <p className={styles.sampleNotice}><strong>Sample order data.</strong> Order counts, activity, and order value switch to live figures when the first order is recorded.</p>
            )}

            <div className={styles.summary}>
              <Metric
                label="Orders today"
                value={<AnimatedValue value={today} />}
                delta={percentChange(today, activity.at(-2)?.total ?? 0)}
                chart={<Sparkline points={activity} label="Orders placed by day over the last seven days" />}
              />
              <Metric
                value={<AnimatedValue value={monthValue} format="pesos" />}
                label="Order value this month"
                delta={percentChange(monthValue, monthlyValue.at(-2)?.total ?? 0)}
                chart={<Sparkline points={monthlyValue} label="Order value over the last five months" format={pesos.format} />}
              />
              <Metric
                label="Completed orders"
                value={<AnimatedValue value={completed} />}
                chart={<Sparkline points={completions} label="Orders completed by day over the last seven days" />}
              />
              <Metric
                label="Open inquiries"
                value={<AnimatedValue value={data.inquiries.unanswered} />}
                chart={<Sparkline points={openInquiriesByDay} label="Currently open inquiries by date received over the last seven days" />}
              />
            </div>

            <div className={styles.reports}>
              <div className={styles.chartRow}>
                <section className={styles.panel} aria-labelledby="order-value">
                  <h2 id="order-value">Order value by period</h2>
                  <p>Total value of orders placed</p>
                  <TrendChart points={periodValues} format={pesos.format} />
                </section>

                <section className={styles.panel} aria-labelledby="customer-volume">
                  <h2 id="customer-volume">Customer volume</h2>
                  <p>Unique customers who placed orders in the last 30 days</p>
                  <CustomerGauge active={data.customerVolume.active} total={data.customerVolume.total} />
                </section>

                <section className={styles.panel} aria-labelledby="order-activity">
                  <h2 id="order-activity">Order activity</h2>
                  <p>Orders placed over the last 7 days</p>
                  <ActivityColumns points={activity} />
                  {activity.every((day) => day.total === 0) && <p className={styles.note}>No orders in this period.</p>}
                </section>
              </div>

              <section className={`${styles.panel} ${styles.monthlyReport}`} aria-labelledby="monthly-order-value">
                <h2 id="monthly-order-value">Monthly order value</h2>
                <p>Value of orders placed over the last five months</p>
                <MonthlyAreaChart points={monthlyValue} format={pesos.format} />
              </section>

              <section className={styles.statusReport} aria-labelledby="order-status">
                {orders.length ? (
                  <ul className={styles.statusDonuts}>
                    {slices.map(({ label, value }) => {
                      const percent = percentOf(value, total);
                      return (
                        <li key={label} className={`${styles.panel} ${styles.statusDonut}`}>
                          <Ring percent={percent} />
                          <div className={styles.donutCaption}>
                            <span>{label}</span>
                            <strong><AnimatedValue value={percent} format="percent" /></strong>
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                ) : <p className={styles.empty}>No orders have been placed yet.</p>}
              </section>

              <div className={styles.operationsGrid}>
                <section className={styles.panel} aria-labelledby="best-sellers">
                  <h2 id="best-sellers">Best-selling products</h2>
                  <p>Top 5 by units in completed orders</p>
                  {sampleSales && <p className={styles.sampleNotice}><strong>Sample sales.</strong> Your best sellers appear here after a completed order records product units.</p>}
                  <ol className={styles.list}>
                    {bestSellers.map(({ id, name, units, image_path }) => {
                      const imagePath = image_path?.trim();
                      return (
                        <li key={id}>
                          <div className={styles.productThumbnail}>
                            {imagePath?.startsWith("/") && !imagePath.startsWith("//") && !imagePath.includes("\\") ? (
                              <Image src={imagePath} alt="" width={48} height={48} />
                            ) : <i className="bi bi-box-seam" aria-hidden="true" />}
                          </div>
                          <div className={styles.productIdentity}><strong>{name}</strong><span className="fs-7"><AnimatedValue value={Number(units)} /> units</span></div>
                        </li>
                      );
                    })}
                  </ol>
                </section>

                <section className={styles.panel} aria-labelledby="branch-stock">
                  <h2 id="branch-stock">Branch stock alerts</h2>
                  <p>Tracked products with no units available after reservations</p>
                  {shortages.length ? (
                    <ul className={styles.alerts}>
                      {shortages.map((branch) => (
                        <li key={branch.branch_id}>
                          <div className={styles.alertLabel}>
                            <span>{branch.branch}</span>
                            <span className={styles.out}><AnimatedValue value={branch.out_of_stock} /> out of stock</span>
                          </div>
                          <div className={styles.track} aria-hidden="true">
                            <span style={{ width: `${(branch.out_of_stock / topShortage) * 100}%` }} />
                          </div>
                        </li>
                      ))}
                    </ul>
                  ) : <p className={styles.empty}>{data.shortages.length ? "No branch stock alerts." : "No branches to report."}</p>}
                </section>

              </div>

            </div>
          </>
        ) : (
          <section className={styles.panel} aria-labelledby="dashboard-unavailable">
            <h2 id="dashboard-unavailable">Reports unavailable</h2>
            <p>Dashboard data could not be loaded. Refresh the page to try again.</p>
          </section>
        )}
      </div>
    </DashboardMotion>
  );
}

function Metric({ label, value, delta, comparison, chart }: {
  label: string;
  value: ReactNode;
  delta?: number | null;
  comparison?: string;
  chart: ReactNode;
}) {
  const change = delta == null ? null : Number(delta.toFixed(1));
  const direction = change === null || change === 0 ? null : change > 0 ? "up" : "down";
  return (
    <section className={`${styles.panel} ${styles.metric}`}>
      <div className={styles.metricBody}>
        <div className={styles.metricTop}>
          <h2 className={styles.metricLabel}>{label}</h2>
          {change !== null && (
            <span className={`${styles.delta} ${direction ? styles[direction] : ""}`}>
              <span aria-hidden="true">
                {direction === "up" ? "▲ " : direction === "down" ? "▼ " : ""}<AnimatedValue value={Math.abs(change)} format="percent" />
              </span>
              <span className="visually-hidden">
                {direction ? `${direction} ${Math.abs(change).toFixed(1)}%` : "No change"}
              </span>
            </span>
          )}
        </div>
        <strong className={`${styles.metricValue} ${theme.gradientText}`}>{value}</strong>
        {comparison && <p>{change === null ? "No comparison available" : comparison}</p>}
      </div>
      {chart}
    </section>
  );
}
