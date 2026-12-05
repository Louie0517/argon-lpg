import { connection } from "next/server";
import Navbar from "@/components/navbar/Navbar";
import { requireAdmin, signOutAdmin } from "@/lib/auth/admin";
import { getDashboardData } from "@/lib/admin/dashboard";
import DashboardOverview from "./DashboardOverview";

export default async function Dashboard() {
  await connection();
  const session = await requireAdmin();
  const now = new Date();
  const timeZone = "Asia/Manila";
  const localTimestamp = new Intl.DateTimeFormat("sv-SE", {
    timeZone,
    dateStyle: "short",
    timeStyle: "medium",
  }).format(now);

  // Use UTC date arithmetic on Manila's calendar date to avoid server timezone drift.
  const today = new Date(localTimestamp.slice(0, 10) + "T00:00:00Z");
  const year = today.getUTCFullYear();
  const month = today.getUTCMonth();
  const day = today.getUTCDate();
  const monday = day - (today.getUTCDay() + 6) % 7;
  const midnight = (y: number, m: number, d: number) =>
    new Date(Date.UTC(y, m, d)).toISOString().slice(0, 10) + " 00:00:00";

  const data = await getDashboardData({
    trendStart: midnight(year, month, day - 6),
    monthlyTrendStart: midnight(year, month - 4, 1),
    customerStart: midnight(year, month, day - 29),
    todayStart: midnight(year, month, day),
    tomorrowStart: midnight(year, month, day + 1),
    asOf: localTimestamp,
    revenuePeriods: {
      weekStart: midnight(year, month, monday),
      nextWeekStart: midnight(year, month, monday + 7),
      monthStart: midnight(year, month, 1),
      nextMonthStart: midnight(year, month + 1, 1),
      yearStart: midnight(year, 0, 1),
      nextYearStart: midnight(year + 1, 0, 1),
    },
  }).catch((error: unknown) => {
    console.error("Failed to load admin dashboard reports", error);
    return null;
  });

  const headerDate = {
    day,
    iso: localTimestamp.slice(0, 10),
    monthYear: new Intl.DateTimeFormat("en-PH", { timeZone, month: "long", year: "numeric" }).format(now),
  };
  const weekday = new Intl.DateTimeFormat("en-PH", { timeZone: "UTC", weekday: "short" });
  const days = Array.from({ length: 7 }, (_, index) => {
    const date = new Date(Date.UTC(year, month, day - 6 + index));
    const key = date.toISOString().slice(0, 10);
    return { key, label: weekday.format(date), total: Number(data?.dailyOrders.find((entry) => entry.day === key)?.total ?? 0) };
  });
  const adminName = session.user?.name?.trim() || "Admin account";
  const monthLabel = new Intl.DateTimeFormat("en-PH", { timeZone: "UTC", month: "short", year: "numeric" });
  const months = Array.from({ length: 5 }, (_, index) => {
    const date = new Date(Date.UTC(year, month - 4 + index, 1));
    const key = date.toISOString().slice(0, 7);
    return { key, label: monthLabel.format(date), total: Number(data?.monthlyOrderValue.find((row) => row.month === key)?.amount ?? 0) };
  });
  return (
    <>
      <Navbar admin={{ full_name: adminName, signOutAction: signOutAdmin }} />
      <DashboardOverview data={data} headerDate={headerDate} days={days} months={months} adminName={adminName} />
    </>
  );
}
