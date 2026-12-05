import { Suspense } from "react";
import PageSkeleton from "@/components/loading/PageSkeleton";
import ProductCards from "./ProductCards";
import legalStyles from "@/components/legal/LegalPage.module.css";

export default function ProductsPage() {
  return (
    <main id="our-products" aria-labelledby="our-products-title">
      <header className={legalStyles.hero}>
        <div className={`container ${legalStyles.heroContent}`}>
          
            <h1 id="our-products-title" className="display-6 fw-bold mb-3">
              Our <span className="products-title-gradient">LPG Products</span>
            </h1>
            <p className=" mb-0" style={{ maxWidth: "65ch" }}>
              Explore Argon LPG&apos;s range of cylinders and storage tanks for homes
              and businesses. Compare capacities to find the right fit for your needs.
            </p>
        
        </div>
      </header>

      <section className="container py-4" aria-label="Product catalog">
        <Suspense fallback={<PageSkeleton kind="catalog" label="Loading products…" />}>
          <ProductCards />
        </Suspense>
      </section>
    </main>
  );
}
