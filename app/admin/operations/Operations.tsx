import { Suspense, type ReactNode } from "react";
import { connection } from "next/server";
import Link from "next/link";
import Navbar from "@/components/navbar/Navbar";
import RouteSkeleton from "@/components/loading/RouteSkeleton";
import { requireAdmin, signOutAdmin } from "@/lib/auth/admin";
import { getInquiries, inventoryData, orderData } from "@/lib/admin/operations";
import { addBranch, adjustStock, createOrder } from "@/lib/admin/operation-actions";
import { isOpenOrder } from "@/lib/order-status";
import { Sparkline } from "../dashboard/Charts";
import InquiryInbox from "../inquiries/InquiryInbox";
import theme from "../AdminTheme.module.css";
import OperationForm from "./OperationForm";
import OperationDialog from "./OperationDialog";
import OrderQueue from "./OrderQueue";
import orderStyles from "./Orders.module.css";
import styles from "./Operations.module.css";

type Area = "inventory" | "orders" | "inquiries";
const currency = new Intl.NumberFormat("en-PH", { style: "currency", currency: "PHP" });

export default function Operations({ area }: { area: Area }) {
  return <Suspense fallback={<RouteSkeleton layout="admin" label={`Loading ${area}…`} />}><Screen area={area} /></Suspense>;
}

async function Screen({ area }: { area: Area }) {
  await connection();
  const session = await requireAdmin();
  return (
    <>
      <Navbar admin={{ full_name: session.user?.name?.trim() || "Admin account", signOutAction: signOutAdmin }} />
      <main className={theme.content}>
        {area === "inventory" ? <Inventory /> : area === "orders" ? <Orders /> : <Inquiries />}
      </main>
    </>
  );
}

function Panel({ title, children }: { title: string; children: ReactNode }) {
  return <section className={`${theme.panel} ${styles.panel}`}><h2>{title}</h2>{children}</section>;
}

function Field({ label, name, maxLength, required = true }: { label: string; name: string; maxLength: number; required?: boolean }) {
  return <label>{label}<input className="form-control" name={name} maxLength={maxLength} required={required} /></label>;
}

async function Inventory() {
  const { branches, products, stock } = await inventoryData();
  const stockByBranch = Map.groupBy(stock, (item) => item.branch_id);

  return (
    <>
      <header className={theme.masthead}>
        <div><h1>Inventory</h1><p>Manage stock and reservations by branch.</p></div>
        <div className={styles.inventoryActions}>
          <OperationDialog label="Adjust stock" icon="bi-sliders">
            {branches.length && products.length ? (
              <OperationForm action={adjustStock} label="Save stock adjustment">
                <label>Branch<select className="form-select" name="branch" required defaultValue=""><option value="" disabled>Select branch</option>{branches.map(({ id, name }) => <option key={id} value={id}>{name}</option>)}</select></label>
                <label>Product<select className="form-select" name="product" required defaultValue=""><option value="" disabled>Select product</option>{products.map(({ id, name, sku }) => <option key={id} value={id}>{name} · {sku}</option>)}</select></label>
                <label>Change in units<input className="form-control" type="number" name="delta" step="1" required placeholder="e.g. 20 to receive, -3 to remove" /></label>
                <Field label="Reason" name="reason" maxLength={255} />
              </OperationForm>
            ) : <p className={styles.empty}>Add a branch and a <Link href="/admin/products">product</Link> to start tracking stock.</p>}
          </OperationDialog>
          <OperationDialog label="Add branch" icon="bi-plus-lg" primary>
            <OperationForm action={addBranch} label="Save branch">
              <Field label="Branch name" name="name" maxLength={150} />
              <Field label="Street address" name="address" maxLength={255} />
              <Field label="City or municipality" name="city" maxLength={100} />
              <div className="row g-2">
                <div className="col-sm-6"><Field label="Phone number (optional)" name="phone" maxLength={20} required={false} /></div>
                <div className="col-sm-6"><Field label="Opening hours (optional)" name="hours" maxLength={150} required={false} /></div>
                <div className="col-sm-6"><label>Latitude<input className="form-control" name="lat" type="number" step="0.000001" min="-90" max="90" required /></label></div>
                <div className="col-sm-6"><label>Longitude<input className="form-control" name="lng" type="number" step="0.000001" min="-180" max="180" required /></label></div>
              </div>
            </OperationForm>
          </OperationDialog>
        </div>
      </header>
      <Panel title="Stock by branch">
        {branches.length ? (
          <table className={styles.branchTable}>
            <caption className="visually-hidden">Branches and their inventory</caption>
            <tbody>
              {branches.map((branch) => {
                const items = stockByBranch.get(branch.id) ?? [];
                const address = branch.street_address.toLowerCase().endsWith(branch.city.toLowerCase())
                  ? branch.street_address
                  : `${branch.street_address}, ${branch.city}`;
                return (
                  <tr key={branch.id}>
                    <td>
                      <details className={styles.branchEntry}>
                        <summary className={styles.branchSummary}>
                          <span className={styles.branchInfo}>
                            <strong>{branch.name}</strong>
                            <span>{address}</span>
                            <span className={styles.branchContact}>
                              <span><i className="bi bi-telephone" aria-hidden="true" /> {branch.phone_number?.trim() || "0900 000 0000 (sample)"}</span>
                              <span><i className="bi bi-clock" aria-hidden="true" /> {branch.opening_hours?.trim() || "Mon–Sat, 8 AM–5 PM (sample)"}</span>
                            </span>
                          </span>
                          <i className={`bi bi-chevron-down ${styles.branchArrow}`} aria-hidden="true" />
                        </summary>
                        <div className={styles.branchDetails}>
                          {items.length ? (
                            <div className="table-responsive" tabIndex={0} role="region" aria-label={`Product stock for ${branch.name}`}>
                              <table className="table align-middle mb-0">
                                <caption className="visually-hidden">{branch.name} product counts</caption>
                                <thead className="table-light"><tr><th scope="col">Product</th><th scope="col" className="text-end">On hand</th><th scope="col" className="text-end">Reserved</th><th scope="col" className="text-end">Available</th></tr></thead>
                                <tbody>{items.map((item) => (
                                  <tr key={item.id}>
                                    <th scope="row">{item.product}<small className={`d-block ${styles.meta}`}>{item.sku}</small></th>
                                    <td className="text-end">{item.on_hand_qty}</td>
                                    <td className="text-end">{item.reserved_qty}</td>
                                    <td className="text-end"><span className={`${theme.status} ${item.on_hand_qty > item.reserved_qty ? theme.success : theme.danger}`}>{item.on_hand_qty - item.reserved_qty}</span></td>
                                  </tr>
                                ))}</tbody>
                              </table>
                            </div>
                          ) : <p className={styles.empty}>This branch has no stock records yet.</p>}
                        </div>
                      </details>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        ) : <p className={styles.empty}>No branches yet. Add a branch to start tracking stock.</p>}
      </Panel>
    </>
  );
}

async function Orders() {
  const { orders, customers, stock } = await orderData();
  const today = new Intl.DateTimeFormat("sv-SE", { timeZone: "Asia/Manila", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
  const day = (offset: number) => new Date(Date.parse(`${today}T00:00:00Z`) + offset * 86_400_000).toISOString().slice(0, 10);
  const dates = Array.from({ length: 7 }, (_, index) => day(index - 6));
  const byDay = Map.groupBy(orders, (order) => order.placed_day);
  type Order = (typeof orders)[number];
  const metrics = [
    { label: "Total orders", measure: () => 1 },
    { label: "Open orders", measure: (order: Order) => Number(isOpenOrder(order.status)) },
    { label: "Cancelled orders", measure: (order: Order) => Number(order.status === "CANCELLED") },
    { label: "Completed order value", measure: (order: Order) => order.status === "COMPLETED" ? Number(order.total_amount) : 0, format: currency.format },
  ];
  const dayLabel = new Intl.DateTimeFormat("en-PH", { month: "short", day: "numeric", timeZone: "UTC" });
  const count = new Intl.NumberFormat("en-PH");

  return (
    <>
      <header className={theme.masthead}>
        <div><h1>Orders</h1><p>Manage orders from placement to delivery.</p></div>
        <OperationDialog label="Record order" icon="bi-plus-lg" primary>
          {customers.length && stock.length ? (
            <OperationForm action={createOrder} label="Record and reserve stock">
              <label>Registered customer<select className="form-select" name="customer" required defaultValue=""><option value="" disabled>Select customer</option>{customers.map(({ id, full_name, email }) => <option key={id} value={id}>{full_name} · {email}</option>)}</select></label>
              <label>Product and branch<select className="form-select" name="stock" required defaultValue=""><option value="" disabled>Select branch stock</option>{stock.map(({ id, label }) => <option key={id} value={id}>{label}</option>)}</select></label>
              <label>Quantity<input className="form-control" name="quantity" type="number" defaultValue="1" min="1" step="1" required /></label>
              <label>Delivery fee (₱)<input className="form-control" name="fee" type="number" defaultValue="0" min="0" step="0.01" required /></label>
              <Field label="Delivery address (defaults to customer address)" name="address" maxLength={255} required={false} />
              <Field label="Phone (defaults to customer phone)" name="phone" maxLength={20} required={false} />
            </OperationForm>
          ) : <p className={styles.empty}>Recording an order requires a registered customer and <Link href="/admin/inventory">available branch stock</Link> for a published product.</p>}
        </OperationDialog>
      </header>
      <section aria-label="Order metrics" className={orderStyles.metrics}>
        {metrics.map(({ label, measure, format = count.format }) => {
          const sum = (list: Order[]) => list.reduce((total, order) => total + measure(order), 0);
          return (
            <div key={label} className={`${theme.panel} ${orderStyles.metric}`}>
              <h2>{label}</h2>
              <strong className={theme.gradientText}>{format(sum(orders))}</strong>
              <div className={orderStyles.chart}>
                <Sparkline label={label + " by order date over the last 7 days"} format={format} points={dates.map((key) => ({
                  key, label: dayLabel.format(new Date(key)), total: sum(byDay.get(key) ?? []),
                }))} />
              </div>
              <p>All time · 7-day trend</p>
            </div>
          );
        })}
      </section>
      <OrderQueue orders={orders} lastWeek={dates[0]} lastMonth={day(-29)} />
    </>
  );
}

async function Inquiries() {
  const inquiries = await getInquiries();
  return (
    <>
      <header className={theme.masthead}>
        <div><h1>Inquiries</h1><p>Review customer messages and partnership requests.</p></div>
      </header>
      <InquiryInbox inquiries={inquiries} />
    </>
  );
}
