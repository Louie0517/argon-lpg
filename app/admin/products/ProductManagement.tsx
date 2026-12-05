"use client";

import { useState } from "react";
import type { getAdminProducts } from "@/lib/admin/products";
import ProductEditorPanel from "./ProductEditorPanel";
import ProductListPanel from "./ProductListPanel";
import theme from "../AdminTheme.module.css";

type Product = Awaited<ReturnType<typeof getAdminProducts>>[number];

export default function ProductManagement({ products }: { products: Product[] }) {
  const [selectedId, setSelectedId] = useState<number | "new">();
  const selectedProduct = products.find((product) => product.id === selectedId);

  function openEditor(id: number | "new") {
    setSelectedId(id);
    document.getElementById("product-editor-title")?.focus();
  }

  return (
    <>
      <header className={theme.masthead}>
        <div><h1>Products</h1><p>Manage LPG listings, prices, and catalog availability.</p></div>
        <button type="button" className="btn btn-primary" onClick={() => openEditor("new")}>
          <i className="bi bi-plus-lg me-2" aria-hidden="true" /> Add product
        </button>
      </header>
      <div className="row g-3">
        <div className="col-12 col-xl-8">
          <ProductListPanel products={products} selectedId={selectedProduct?.id} onSelect={openEditor} />
        </div>
        <div className="col-12 col-xl-4">
          <ProductEditorPanel product={selectedProduct} creating={selectedId === "new"} />
        </div>
      </div>
    </>
  );
}
