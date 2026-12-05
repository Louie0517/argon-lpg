import Image from "next/image";
import { connection } from "next/server";
import ScrollReveal from "@/components/effects/ScrollReveal";
import { getCatalogProducts } from "@/lib/admin/products";
import { formatProductPrice } from "@/lib/cart";
import AddToCartButton from "./AddToCartButton";
import { previewProducts } from "./previewProducts";
import styles from "./ProductsPage.module.css";

type Product = Awaited<ReturnType<typeof getCatalogProducts>>[number] | (typeof previewProducts)[number];
const purchaseButtonClass = `btn w-100 ${styles.purchase}`;

export default async function ProductCards() {
  await connection();
  const catalog = await getCatalogProducts().catch((error: unknown) => {
    const code =
      error instanceof Error && "code" in error && typeof error.code === "string"
        ? error.code
        : "UNKNOWN";
    console.error("Product catalog query failed", code);
    return null;
  });
  const products = catalog?.length ? catalog : previewProducts;

  return (
    <>
      {catalog === null && (
        <p className="text-body-secondary">Live prices are unavailable. Please check again later.</p>
      )}
      <ul className="row row-cols-1 row-cols-sm-2 row-cols-md-3 row-cols-xl-4 g-3 list-unstyled mb-0">
        {products.map((product) => (
          <li key={product.id ?? product.src} className="col">
            <ProductCard product={product} />
          </li>
        ))}
      </ul>
    </>
  );
}

function ProductCard({ product }: { product: Product }) {
  const { id, src, name, label, description, price } = product;

  return (
    <ScrollReveal className="h-100">
      <article className={`card h-100 ${styles.card}`}>
        <div className={`ratio ratio-4x3 ${styles.photo}`}>
          <Image
            src={src}
            alt=""
            fill
            sizes="(min-width: 1200px) 25vw, (min-width: 768px) 33vw, (min-width: 576px) 50vw, 100vw"
            className="object-fit-contain p-3"
          />
          {label && (
            <div className="p-3">
              <span className={`badge rounded-pill ${styles.weight}`}>{label}</span>
            </div>
          )}
        </div>
        <div className="card-body d-flex flex-column align-items-start">
          <h2 className="card-title h6 fw-bold mb-1">{name}</h2>
          <p className={`card-text mb-2 ${styles.description}`}>{description}</p>
          <p className={`mt-auto mb-2 ${styles.price}`}>
            {price === null ? "Price pending" : formatProductPrice(price)}
          </p>
          {id !== null && price !== null ? (
            <AddToCartButton id={id} className={purchaseButtonClass} />
          ) : (
            <button type="button" className={purchaseButtonClass} disabled>
              <i className="bi bi-cart3 me-2" aria-hidden="true" />
              Add to cart
            </button>
          )}
        </div>
      </article>
    </ScrollReveal>
  );
}
