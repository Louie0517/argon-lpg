"use client";

import { useActionState, useState } from "react";
import type { getAdminProducts } from "@/lib/admin/products";
import { saleTypes } from "../../../lib/saleTypes";
import { updateProduct } from "../../../lib/actions";
import theme from "../AdminTheme.module.css";

type Product = Awaited<ReturnType<typeof getAdminProducts>>[number];

export default function ProductEditorPanel({ product, creating }: { product?: Product; creating: boolean }) {
  return (
    <section className={`card ${theme.panel}`} aria-labelledby="product-editor-title">
      <div className="card-header bg-transparent py-3">
        <h2 id="product-editor-title" tabIndex={-1} className="h5 fw-bold mb-0">
          <i className="bi bi-pencil-square me-2" aria-hidden="true" /> {creating ? "Add product" : "Edit product"}
        </h2>
      </div>
      <div className="card-body">
        {product || creating ? <EditorForm key={product?.id ?? "new"} product={product} /> : (
          <p className="mb-0 text-body-secondary">Choose Edit next to a product to update its details.</p>
        )}
      </div>
    </section>
  );
}

function EditorForm({ product }: { product?: Product }) {
  const [result, formAction, pending] = useActionState(updateProduct, null);
  const [draft, setDraft] = useState({
    name: product?.name ?? "",
    sku: product?.sku ?? "",
    price: product ? ((product.price ?? 0) / 100).toFixed(2) : "",
    weight: product?.net_weight_kg ?? "",
    description: product?.description ?? "",
    imagePath: product?.image_path ?? "",
    saleType: product?.sale_type ?? "",
    published: product?.isActive ?? false,
  });

  const fields = [
    { name: "name", label: "Product name", maxLength: 150 },
    { name: "sku", label: "SKU", maxLength: 50 },
    { name: "price", label: "Price (₱)", maxLength: 11 },
    { name: "weight", label: "Net weight (kg)", maxLength: 7 },
  ] as const;

  return (
    <form action={formAction}>
      <input type="hidden" name="id" value={product?.id ?? ""} />
      <fieldset disabled={pending} className="row g-3">
        {fields.map(({ name, label, maxLength }) => (
          <div className={name === "price" || name === "weight" ? "col-12 col-sm-6" : "col-12"} key={name}>
            <label className="form-label fw-medium" htmlFor={`edit-${name}`}>{label}</label>
            <input
              className="form-control"
              id={`edit-${name}`}
              name={name}
              inputMode={name === "price" || name === "weight" ? "decimal" : undefined}
              maxLength={maxLength}
              value={draft[name]}
              onChange={(event) => setDraft({ ...draft, [name]: event.target.value })}
              required
            />
          </div>
        ))}
        <div className="col-12">
          <label className="form-label fw-medium" htmlFor="edit-sale-type">Sale type</label>
          <select id="edit-sale-type" name="saleType" className="form-select" value={draft.saleType} onChange={(event) => setDraft({ ...draft, saleType: event.target.value })}>
            <option value="">Unassigned</option>
            {saleTypes.map(({ value, label }) => <option key={value} value={value}>{label}</option>)}
          </select>
        </div>
        <div className="col-12">
          <label className="form-label fw-medium" htmlFor="edit-description">Description</label>
          <textarea id="edit-description" name="description" className="form-control" rows={3} maxLength={4000} value={draft.description} onChange={(event) => setDraft({ ...draft, description: event.target.value })} />
        </div>
        <div className="col-12">
          <label className="form-label fw-medium" htmlFor="edit-image">Image path</label>
          <input id="edit-image" name="imagePath" className="form-control" placeholder="/Product-4.png" maxLength={255} value={draft.imagePath} onChange={(event) => setDraft({ ...draft, imagePath: event.target.value })} />
        </div>
        <div className="col-12">
          <div className="form-check form-switch">
            <input id="edit-published" name="published" type="checkbox" role="switch" className="form-check-input" checked={draft.published} onChange={(event) => setDraft({ ...draft, published: event.target.checked })} />
            <label className="form-check-label" htmlFor="edit-published">Published in the customer catalog</label>
          </div>
        </div>
        <div className="col-12">
          <button type="submit" className="btn btn-primary w-100">
            {pending ? "Saving…" : product ? "Save changes" : "Add product"}
          </button>
        </div>
      </fieldset>
      {result && (
        <p className={`alert mt-3 mb-0 ${result.ok ? "alert-success" : "alert-danger"}`} role={result.ok ? "status" : "alert"}>
          {result.message}
        </p>
      )}
    </form>
  );
}
