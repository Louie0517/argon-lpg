import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { getCustomerAccount, getCustomerOrders } from "@/lib/customer/orders";
import { orderStatusLabel } from "@/lib/order-status";
import trackOrderIllustration from "@/public/track-order-sign-in-v2.png";
import styles from "../track-orders/TrackOrders.module.css";

const pesos = new Intl.NumberFormat("en-PH", { style: "currency", currency: "PHP" });

export type OrderSearchParams = Promise<{ reference?: string | string[] }>;

export default function CustomerOrders({ searchParams, tracking = false }: { searchParams: OrderSearchParams; tracking?: boolean }) {
  return (
    <main className={tracking ? `container ${styles.page}` : "container py-5"}>
      <Suspense fallback={<p role="status">Loading your orders…</p>}>
        <OrderResults searchParams={searchParams} tracking={tracking} />
      </Suspense>
    </main>
  );
}

async function OrderResults({ searchParams, tracking }: { searchParams: OrderSearchParams; tracking: boolean }) {
  await connection();
  const params = await searchParams;
  const reference = typeof params.reference === "string" ? params.reference.trim().toUpperCase().slice(0, 30) : "";
  const account = await getCustomerAccount();

  if (!account) {
    if (tracking) {
      return (
        <section className={styles.signIn} aria-labelledby="track-order-title">
          <Image src={trackOrderIllustration} alt="" sizes="520px" className={styles.illustration} />
          <h1 id="track-order-title">Track Order</h1>
          <p>Sign in with your registered customer account to track your order.</p>
          <Link href="/login" className="btn btn-primary">Sign in</Link>
        </section>
      );
    }
    return (
      <>
        <h1 className="fw-bold text-primary">My orders</h1>
        <p><Link href="/login">Sign in with your registered customer account</Link> to view your orders.</p>
      </>
    );
  }

  const orders = tracking && !reference ? [] : await getCustomerOrders(account.id, reference);
  return (
    <>
      <h1 className="fw-bold text-primary">{tracking ? "Track your order" : "My orders"}</h1>
      <div className="card border rounded-4 bg-primary-subtle p-3 p-md-4 my-4">
        <form className="row g-2 align-items-end" action="/track-orders">
          <div className="col-sm">
            <label className="form-label fw-semibold" htmlFor="order-reference">Order reference</label>
            <input className="form-control" id="order-reference" name="reference" defaultValue={reference} maxLength={30}
              placeholder="Enter your order reference" autoComplete="off" required />
          </div>
          <div className="col-sm-auto"><button className="btn btn-primary" type="submit">Track order</button></div>
        </form>
        {tracking && <Link className="mt-3 align-self-start" href="/my-orders">View all my orders</Link>}
      </div>
      {orders.length > 0 ? (
        <ul className="list-unstyled d-grid gap-3">
          {orders.map((order) => (
            <li key={order.id} className="card rounded-4 p-3 p-md-4">
              <div className="d-flex flex-wrap gap-2 justify-content-between align-items-start">
                <div>
                  <h2 className="h6 text-break mb-1">{order.order_reference}</h2>
                  <p className="small text-body-secondary mb-0">Placed {order.placed}</p>
                </div>
                <span className="badge rounded-pill text-bg-primary">{order.status ? orderStatusLabel(order.status) : "Status unavailable"}</span>
              </div>
              <p className="fw-semibold mt-3 mb-0">{pesos.format(Number(order.total_amount))}</p>
              {!tracking && <Link className="mt-2 align-self-start" href={`/track-orders?reference=${encodeURIComponent(order.order_reference)}`}>Track order</Link>}
            </li>
          ))}
        </ul>
      ) : reference ? <p className="alert alert-light border">No order with that reference was found in your account.</p>
        : tracking ? null : <p className="alert alert-light border">You have no orders yet. <Link href="/products">Browse products</Link></p>}
    </>
  );
}
