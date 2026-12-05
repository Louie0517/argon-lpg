import { Suspense } from "react";
import PageSkeleton from "@/components/loading/PageSkeleton";
import CartWithCatalog from "./CartWithCatalog";
import styles from "./CartPage.module.css";
import Footer from "@/components/footer/Footer";

export default function CartPage() {
  return (
    <main className={styles.page}>
      <div className="container mb-5">
        <header className={styles.header}>
          <div>
            <h1 className="h2 fw-bold mb-1">Ready to Order?</h1>
            <p className="mb-0 text-body-secondary">Review your cylinders and delivery details before checkout.</p>
          </div>
          <ol className={styles.steps} aria-label="Order progress">
            <li aria-current="step"><span>1</span>Cart</li>
            <li><span>2</span>Checkout</li>
            <li><span>3</span>Confirmation</li>
          </ol>
        </header>
        <Suspense fallback={<PageSkeleton kind="cart" label="Loading your cart…" />}>
          <CartWithCatalog />
        </Suspense>
      </div>
      <Footer/>
    </main>
  );
}

