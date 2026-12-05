"use client";

import { useState } from "react";
import type { orderData } from "@/lib/admin/operations";
import { updateOrderStatus } from "@/lib/admin/operation-actions";
import { isOpenOrder, orderStatusLabel, orderSteps } from "@/lib/order-status";
import OperationForm from "./OperationForm";
import OperationDialog from "./OperationDialog";
import styles from "./Orders.module.css";
import theme from "../AdminTheme.module.css";

type Order = Awaited<ReturnType<typeof orderData>>["orders"][number];
type Group = "all" | "open" | "closed";
type Sort = "newest" | "oldest" | "highest";
const groups: { value: Group; label: string }[] = [
  { value: "all", label: "All orders" },
  { value: "open", label: "Open" },
  { value: "closed", label: "Closed" },
];
const pesos = new Intl.NumberFormat("en-PH", { style: "currency", currency: "PHP" });
const date = new Intl.DateTimeFormat("en-PH", { dateStyle: "medium", timeZone: "UTC" });

function formatDate(day: string) {
  return date.format(new Date(`${day}T00:00:00Z`));
}

export default function OrderQueue({ orders, lastWeek, lastMonth }: {
  orders: Order[];
  lastWeek: string;
  lastMonth: string;
}) {
  const [group, setGroup] = useState<Group>("all");
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [since, setSince] = useState("");
  const [sort, setSort] = useState<Sort>("newest");
  const [size, setSize] = useState(10);
  const [page, setPage] = useState(0);
  const query = search.trim().toLowerCase();

  const filtered = orders.filter((order) => {
    const closed = order.status === "COMPLETED" || order.status === "CANCELLED";
    return (group === "all" || (group === "open" ? isOpenOrder(order.status) : closed)) &&
      (!status || order.status === status) &&
      (!since || order.placed_day >= since) &&
      (!query || [order.order_reference, order.customer_name, order.recipient_name, order.branch].some((value) => value.toLowerCase().includes(query)));
  });
  if (sort === "oldest") filtered.reverse();
  if (sort === "highest") filtered.sort((a, b) => Number(b.total_amount) - Number(a.total_amount));

  const lastPage = Math.max(0, Math.ceil(filtered.length / size) - 1);
  const current = Math.min(page, lastPage);
  const offset = current * size;

  return (
    <section aria-label="Order queue" className={styles.queue}>
      <div className={styles.toolbar}>
        <div className={styles.groups} role="group" aria-label="Order group">
          {groups.map(({ value, label }) => (
            <button key={value} type="button" aria-pressed={group === value} onClick={() => { setGroup(value); setStatus(""); setPage(0); }}>{label}</button>
          ))}
        </div>
        <div className={styles.filters}>
          <label className={styles.search}>
            <i className="bi bi-search" aria-hidden="true" />
            <span className="visually-hidden">Search orders</span>
            <input type="search" className="form-control" placeholder="Search orders" value={search}
              onChange={(event) => { setSearch(event.target.value); setPage(0); }} />
          </label>
          <label><span className="visually-hidden">Date range</span>
            <select className="form-select" value={since} onChange={(event) => { setSince(event.target.value); setPage(0); }}>
              <option value="">All dates</option>
              <option value={lastWeek}>Last 7 days</option>
              <option value={lastMonth}>Last 30 days</option>
            </select>
          </label>
          <label><span className="visually-hidden">Order status</span>
            <select className="form-select" value={status} onChange={(event) => { setStatus(event.target.value); setPage(0); }}>
              <option value="">All statuses</option>
              {Object.keys(orderSteps).map((value) => <option key={value} value={value}>{orderStatusLabel(value)}</option>)}
            </select>
          </label>
          <label><span className="visually-hidden">Sort orders</span>
            <select className="form-select" value={sort} onChange={(event) => { setSort(event.target.value as Sort); setPage(0); }}>
              <option value="newest">Newest first</option>
              <option value="oldest">Oldest first</option>
              <option value="highest">Highest total</option>
            </select>
          </label>
        </div>
      </div>
      <div className={`${theme.panel} ${styles.tableShell}`}>
        <div className="table-responsive" role="region" aria-label="Orders table" tabIndex={0}>
          <table className={styles.table}>
            <thead><tr>
              <th scope="col">Order ID<span className={styles.mobileCustomer}> / Customer</span></th>
              <th scope="col" className={styles.optional}>Customer</th><th scope="col" className={styles.optional}>Date</th>
              <th scope="col" className={styles.optional}>Units</th><th scope="col">Total</th><th scope="col">Status</th>
              <th scope="col"><span className="visually-hidden">Actions</span></th>
            </tr></thead>
            <tbody>
              {filtered.slice(offset, offset + size).map((order) => (
                <tr key={order.id}>
                  <th scope="row">
                    <span className={styles.reference}>{order.order_reference}</span>
                    <span className={styles.mobileCustomer}>{order.customer_name}</span>
                  </th>
                  <td className={styles.optional}>{order.customer_name}</td>
                  <td className={styles.optional}><time dateTime={order.placed_day}>{formatDate(order.placed_day)}</time></td>
                  <td className={styles.optional}>{order.items.reduce((sum, item) => sum + item.quantity, 0)}</td>
                  <td className={styles.amount}>{pesos.format(Number(order.total_amount))}</td>
                  <td><Status status={order.status} /></td>
                  <td><OrderDetails order={order} /></td>
                </tr>
              ))}
              {!filtered.length && <tr><td className={styles.empty} colSpan={7}>{orders.length ? "No orders match your filters." : "Recorded orders will appear here."}</td></tr>}
            </tbody>
          </table>
        </div>
        <footer className={styles.pagination}>
          <label className={styles.pageSize}>Rows per page
            <select className="form-select form-select-sm" value={size} onChange={(event) => { setSize(Number(event.target.value)); setPage(0); }}>
              {[10, 25, 50].map((value) => <option key={value}>{value}</option>)}
            </select>
          </label>
          <span aria-live="polite">{filtered.length ? `${offset + 1}–${Math.min(offset + size, filtered.length)} of ${filtered.length}` : "0 orders"}</span>
          <div className="d-flex gap-2">
            <button type="button" className="btn btn-sm btn-outline-primary" disabled={current === 0} onClick={() => setPage(current - 1)}>Previous</button>
            <button type="button" className="btn btn-sm btn-outline-primary" disabled={current >= lastPage} onClick={() => setPage(current + 1)}>Next</button>
          </div>
        </footer>
      </div>
    </section>
  );
}

function Status({ status }: { status: Order["status"] }) {
  const tone = status === "COMPLETED" ? theme.success
    : status === "CANCELLED" ? theme.danger
    : status === "PENDINGS" ? theme.warning
    : isOpenOrder(status) ? theme.active : "";
  return <span className={`${theme.status} ${tone}`}>{status ? orderStatusLabel(status) : "Unassigned"}</span>;
}

function OrderDetails({ order }: { order: Order }) {
  const next = order.status ? orderSteps[order.status] : [];
  return (
    <OperationDialog label={`Order ${order.order_reference}`} icon="bi-three-dots" iconOnly>
      <p className={styles.detailMeta}><Status status={order.status} /> · {formatDate(order.placed_day)}</p>
      <dl className={styles.details}>
        <div><dt>Recipient</dt><dd>{order.recipient_name}</dd></div>
        <div><dt>Branch</dt><dd>{order.branch}</dd></div>
        <div><dt>Delivery address</dt><dd>{order.delivery_address}</dd></div>
        <div><dt>Phone</dt><dd>{order.phone_number}</dd></div>
      </dl>
      <h3 className="h6 fw-semibold">Products</h3>
      <ul className={styles.lineItems}>
        {order.items.map((item) => <li key={item.id}>{item.quantity} × {item.name} <span>{pesos.format(Number(item.unit_price))} each</span></li>)}
        {!order.items.length && <li>No items recorded.</li>}
      </ul>
      {next.length > 0 && (
        <OperationForm action={updateOrderStatus} label="Update status">
          <input type="hidden" name="id" value={order.id} />
          <input type="hidden" name="current" value={order.status ?? ""} />
          <label>Next status
            <select key={order.status} className="form-select" name="status" required defaultValue="">
              <option value="" disabled>Choose status</option>
              {next.map((value) => <option key={value} value={value}>{orderStatusLabel(value)}</option>)}
            </select>
          </label>
        </OperationForm>
      )}
    </OperationDialog>
  );
}
