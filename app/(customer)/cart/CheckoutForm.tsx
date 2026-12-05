"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { changeCartQuantity } from "@/lib/cart";
import { placeOrder } from "./placeOrder";
import styles from "./CartPage.module.css";

export type CheckoutOptions = {
  reference: string;
  customer: { name: string; address: string; phone: string };
  branches: { id: number; name: string; city: string; stock: Record<number, number> }[];
};

type Item = { id: number; price: number; quantity: number };
type Result = Awaited<ReturnType<typeof placeOrder>> | null;

export default function CheckoutForm({ options, items, blocked, onPlaced }: {
  options: CheckoutOptions | null;
  items: Item[];
  blocked: boolean;
  onPlaced: () => void;
}) {
  const [details, setDetails] = useState({
    recipient: options?.customer.name ?? "",
    address: options?.customer.address ?? "",
    phone: options?.customer.phone ?? "",
    branch: "",
  });
  const [result, submit, pending] = useActionState<Result, FormData>(async (_previous, form) => {
    let response: Awaited<ReturnType<typeof placeOrder>>;
    try {
      response = await placeOrder(form);
    } catch {
      return { ok: false, message: "The connection was interrupted. Try again to confirm your order." };
    }
    if (response.ok) {
      onPlaced();
      for (const { id, quantity } of JSON.parse(String(form.get("items"))) as Item[]) {
        changeCartQuantity(id, -quantity);
      }
    }
    return response;
  }, null);

  if (result?.ok) {
    return (
      <div className="alert alert-success mb-0" role="status">
        <h3 className="h6 fw-bold">Order placed</h3>
        <p className="mb-2">Reference <strong className="text-break">{result.reference}</strong></p>
        <Link className="btn btn-sm btn-success" href={`/track-orders?reference=${encodeURIComponent(result.reference)}`}>Track this order</Link>
      </div>
    );
  }
  if (!items.length || blocked) return <p className="small text-body-secondary mb-0">{blocked ? "Remove unavailable products before ordering." : "Add an item to start your order."}</p>;
  if (!options) {
    return <p className="small mb-0"><Link href="/login?next=cart">Sign in with a registered customer account</Link> or <Link href="/register">create an account</Link> to order.</p>;
  }
  const branches = options.branches.filter((branch) =>
    items.every(({ id, quantity }) => (branch.stock[id] ?? 0) >= quantity),
  );
  if (!branches.length) {
    return <p className="small text-body-secondary mb-0" role="status">No branch has enough stock for your entire cart. Adjust the items or quantities to continue.</p>;
  }

  const selectedBranch = branches.some(({ id }) => String(id) === details.branch) ? details.branch : "";

  return (
    <form action={submit} className="mt-3" aria-labelledby="checkout-heading">
      <h3 id="checkout-heading" className="h6 fw-bold mb-3">Delivery details</h3>
      <input type="hidden" name="reference" value={options.reference} />
      <input type="hidden" name="items" value={JSON.stringify(items)} />
      <fieldset className="d-grid gap-3" disabled={pending}>
        <label>Fulfillment branch
          <select className="form-select mt-1" name="branch" required value={selectedBranch} onChange={(event) => setDetails({ ...details, branch: event.target.value })}>
            <option value="" disabled>Choose a branch</option>
            {branches.map((branch) => <option key={branch.id} value={branch.id}>{branch.name} - {branch.city}</option>)}
          </select>
        </label>
        <label>Recipient name
          <input className="form-control mt-1" name="recipient" autoComplete="name" maxLength={150} required value={details.recipient} onChange={(event) => setDetails({ ...details, recipient: event.target.value })} />
        </label>
        <label>Delivery address
          <textarea className="form-control mt-1" name="address" autoComplete="street-address" maxLength={255} rows={2} required value={details.address} onChange={(event) => setDetails({ ...details, address: event.target.value })} />
        </label>
        <label>Phone number
          <input className="form-control mt-1" type="tel" name="phone" autoComplete="tel" maxLength={20} required value={details.phone} onChange={(event) => setDetails({ ...details, phone: event.target.value })} />
        </label>
        <button className={`btn btn-primary ${styles.checkout}`} type="submit">{pending ? "Placing order..." : "Place order (cash on delivery)"}</button>
      </fieldset>
      {result && !result.ok && <p className="alert alert-danger mt-3 mb-0" role="alert">{result.message} <Link href="/my-orders">View My Orders</Link></p>}
    </form>
  );
}
