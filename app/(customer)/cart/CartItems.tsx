"use client";

import Image from "next/image";
import Link from "next/link";
import PageSkeleton from "@/components/loading/PageSkeleton";
import { useState, useSyncExternalStore } from "react";
import {
  changeCartQuantity,
  formatProductPrice,
  MAX_CART_QUANTITY,
  parseCart,
  readCart,
  removeCartItems,
  subscribeToCart,
} from "@/lib/cart";
import type { getCatalogProducts } from "@/lib/admin/products";
import CheckoutForm, { type CheckoutOptions } from "./CheckoutForm";
import styles from "./CartPage.module.css";

type CatalogProduct = Awaited<ReturnType<typeof getCatalogProducts>>[number];
type CartItem = Omit<CatalogProduct, "price"> & {
  price: number;
  quantity: number;
};
type UpdateQuantity = (id: number, change: number | null) => void;
const emptySnapshot = () => null;
const storageError = "Your browser could not save the cart.";

export default function CartItems({ products, checkout }: { products: CatalogProduct[]; checkout: CheckoutOptions | null }) {
  const snapshot = useSyncExternalStore(subscribeToCart, readCart, emptySnapshot);
  const [message, setMessage] = useState("");

  const catalog = new Map(products.map((product) => [String(product.id), product]));
  const items: CartItem[] = [];
  const unavailable: string[] = [];

  for (const [id, quantity] of Object.entries(parseCart(snapshot ?? "{}"))) {
    const product = catalog.get(id);
    if (product && product.price !== null) {
      items.push({ ...product, price: product.price, quantity });
    } else {
      unavailable.push(id);
    }
  }

  const count = items.reduce((total, item) => total + item.quantity, 0);
  const subtotal = items.reduce((total, item) => total + item.price * item.quantity, 0);
  const hasUnavailable = unavailable.length > 0;

  function updateQuantity(id: number, change: number | null) {
    setMessage(changeCartQuantity(id, change) ? "" : storageError);
  }

  function removeUnavailable() {
    setMessage(removeCartItems(unavailable) ? "" : storageError);
  }

  return (
    <div className="row g-4 align-items-start">
      <section className="col-12 col-lg-7" aria-labelledby="cart-items-heading">
        <div className={styles.panel}>
          <div className={styles.panelHeading}>
            <h2 id="cart-items-heading">
              <i className="bi bi-bag" aria-hidden="true" /> Cart items
            </h2>
            {count > 0 && (
              <span className={styles.count} aria-live="polite">
                {count} {count === 1 ? "item" : "items"}
              </span>
            )}
          </div>

          {snapshot === null ? (
            <div className="mt-3"><PageSkeleton kind="table" label="Loading your cart…" /></div>
          ) : items.length > 0 ? (
            <>
              <ul className="list-unstyled mb-0">
                {items.map((item) => (
                  <CartItemRow key={item.id} item={item} onUpdate={updateQuantity} />
                ))}
              </ul>
              <Link href="/products" className="btn btn-outline-primary mt-3">
                <i className="bi bi-arrow-left me-2" aria-hidden="true" />Continue shopping
              </Link>
            </>
          ) : (
            <EmptyCart hasUnavailable={hasUnavailable} />
          )}

          {hasUnavailable && (
            <div className={styles.notice}>
              <p className="mb-1">Some saved products are currently unavailable.</p>
              <button type="button" className="btn btn-link btn-sm px-0" onClick={removeUnavailable}>
                Remove unavailable items
              </button>
            </div>
          )}
          {message && <p role="status" className="small text-danger mt-3 mb-0">{message}</p>}
        </div>
      </section>

      <CartSummary subtotal={subtotal} items={items} checkout={checkout} blocked={hasUnavailable} />
    </div>
  );
}

function CartItemRow({ item, onUpdate }: { item: CartItem; onUpdate: UpdateQuantity }) {
  const { id, name, label, src, price, quantity } = item;

  return (
    <li className={styles.item}>
      <div className={styles.thumbnail}>
        <Image src={src} alt="" width={88} height={88} />
      </div>
      <div className={styles.itemDetails}>
        <h3 className="h6 fw-bold mb-1">{name}</h3>
        {label && <span className={styles.weight}>{label}</span>}
        <p className="small text-body-secondary mt-1 mb-0">{formatProductPrice(price)} each</p>
      </div>
      <div className={styles.itemControls}>
        <div className={styles.quantity} role="group" aria-label={`Quantity for ${name}`}>
          <button
            type="button"
            onClick={() => onUpdate(id, -1)}
            disabled={quantity === 1}
            aria-label={`Decrease quantity of ${name}`}
          >
            −
          </button>
          <span aria-live="polite">{quantity}</span>
          <button
            type="button"
            onClick={() => onUpdate(id, 1)}
            disabled={quantity === MAX_CART_QUANTITY}
            aria-label={`Increase quantity of ${name}`}
          >
            +
          </button>
        </div>
        <button
          type="button"
          className="btn btn-link btn-sm px-0"
          onClick={() => onUpdate(id, null)}
          aria-label={`Remove ${name} from cart`}
        >
          Remove
        </button>
      </div>
      <strong className={styles.lineTotal}>{formatProductPrice(price * quantity)}</strong>
    </li>
  );
}

function EmptyCart({ hasUnavailable }: { hasUnavailable: boolean }) {
  return (
    <div className={styles.empty}>
      {!hasUnavailable && (
        <Image
          src="/empty-cart.png"
          alt="empty cart image"
          width={420}
          height={300}
          className={`d-block mx-auto mb-3 ${styles.emptyImage}`}
        />
      )}
      <h3 className="h5 fw-bold mb-2">
        {hasUnavailable ? "No available items in your cart" : "Your cart is empty"}
      </h3>
      <p className="text-body-secondary mb-3">Browse LPG products to find the right cylinder for your needs.</p>
      <Link href="/products" className="btn btn-primary">Browse LPG products</Link>
    </div>
  );
}

function CartSummary({ subtotal, items, checkout, blocked }: {
  subtotal: number;
  items: CartItem[];
  checkout: CheckoutOptions | null;
  blocked: boolean;
}) {
  const [placed, setPlaced] = useState(false);
  const formattedSubtotal = formatProductPrice(subtotal);

  return (
    <aside className="col-12 col-lg-5" aria-labelledby="order-summary-heading">
      <div className={styles.panel}>
        <div className={styles.panelHeading}>
          <h2 id="order-summary-heading">
            <i className="bi bi-receipt" aria-hidden="true" /> Order summary
          </h2>
        </div>
        {!placed && <dl className={styles.summary}>
          <div><dt>Subtotal</dt><dd>{formattedSubtotal}</dd></div>
          <div><dt>Delivery fee</dt><dd>{formatProductPrice(0)}</dd></div>
          <div className={styles.total}>
            <dt>Order total</dt><dd>{formattedSubtotal}</dd>
          </div>
        </dl>}
        <CheckoutForm options={checkout} items={items.map(({ id, price, quantity }) => ({ id, price, quantity }))} blocked={blocked} onPlaced={() => setPlaced(true)} />
      </div>
    </aside>
  );
}
