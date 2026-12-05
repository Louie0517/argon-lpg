import { randomUUID } from "node:crypto";
import { connection } from "next/server";
import { getCatalogProducts } from "@/lib/admin/products";
import { getCheckoutBranches, getCustomerAccount } from "@/lib/customer/orders";
import CartItems from "./CartItems";
import styles from "./CartPage.module.css";

export default async function CartWithCatalog() {
  await connection();
  const [products, customer] = await Promise.all([getCatalogProducts(), getCustomerAccount()]).catch(() => [null, null] as const);

  if (products === null) {
    return (
      <p className={styles.panel} role="status">
        Product details are temporarily unavailable. Refresh to try again.
      </p>
    );
  }

  const branches = customer ? await getCheckoutBranches() : [];
  const checkout = customer ? {
    reference: "ARG-" + randomUUID().replaceAll("-", "").slice(0, 24).toUpperCase(),
    customer: { name: customer.full_name, address: customer.customer_address ?? "", phone: customer.phone_number ?? "" },
    branches,
  } : null;
  return <CartItems products={products} checkout={checkout} />;
}
