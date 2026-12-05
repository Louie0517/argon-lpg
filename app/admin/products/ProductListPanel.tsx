"use client";

import { useState } from "react";
import { formatProductPrice } from "@/lib/cart";

import styles from "./AdminProducts.module.css";
import theme from "../AdminTheme.module.css";
import Image from "next/image";

type ProductListItem = {
  id: number;
  name: string;
  sku: string;
  image_path: string;
  sale_type:string;
  price: number | null; 
  net_weight_kg:string;
  isActive: boolean;
};

type ProductListPanelProps = {
  products: ProductListItem[];
  selectedId?: number;
  onSelect: (id: number) => void;
};

const sortableColumns = [
  { key: "name", label: "Product Name", value: (product: ProductListItem) => product.name },
  { key: "price", label: "Price", value: (product: ProductListItem) => product.price },
  { key: "weight", label: "Net weight (kg)", value: (product: ProductListItem) => Number(product.net_weight_kg) },
  { key: "saleType", label: "Sale type", value: (product: ProductListItem) => product.sale_type || null },
  { key: "status", label: "Status", value: (product: ProductListItem) => Number(product.isActive) },
] as const;

type SortKey = (typeof sortableColumns)[number]["key"];

export default function ProductListPanel({
  products,
  selectedId,
  onSelect,
}: ProductListPanelProps) {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [expandedId, setExpandedId] = useState<number | null>(null);
  const [sort, setSort] = useState<{ key: SortKey; direction: "ascending" | "descending" }>();
  const query = search.trim().toLowerCase();

  const visibleProducts = products.filter((product) => {
    const matchesSearch =
      product.name.toLowerCase().includes(query) ||
      product.sku.toLowerCase().includes(query);
    const matchesStatus =
      status === "all" || product.isActive === (status === "published");

    return matchesSearch && matchesStatus;
  });

  const selectedColumn = sortableColumns.find(({ key }) => key === sort?.key);
  if (selectedColumn && sort) {
    visibleProducts.sort((a, b) => {
      const left = selectedColumn.value(a);
      const right = selectedColumn.value(b);
      if (left === right) return 0;
      if (left === null) return 1;
      if (right === null) return -1;
      const order = typeof left === "number" && typeof right === "number"
        ? left - right
        : String(left).localeCompare(String(right));
      return sort.direction === "ascending" ? order : -order;
    });
  }

  return (
    <section className={`card ${theme.panel} ${styles.productList}`} aria-labelledby="product-list-title">
      <div className="card-body">
        <h2 id="product-list-title" className="h5 fw-bold mb-3">Product list</h2>
        <div className={`row g-2 ${styles.toolbar}`}>
          <div className="col-12 col-sm">
            <label htmlFor="product-search" className="visually-hidden">
              Search products
            </label>
            <input
              id="product-search"
              type="search"
              className="form-control"
              placeholder="Search by name or SKU"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>
          <div className="col-12 col-sm-auto">
            <label htmlFor="product-status" className="visually-hidden">
              Filter by status
            </label>
            <select
              id="product-status"
              className="form-select"
              value={status}
              onChange={(event) => setStatus(event.target.value)}
            >
              <option value="all">All statuses</option>
              <option value="published">Published</option>
              <option value="draft">Draft</option>
            </select>
          </div>
        <div className={styles.compactSort}>
          <label htmlFor="product-sort" className="visually-hidden">Sort products by</label>
          <select id="product-sort" className="form-select"
            value={sort ? `${sort.key}:${sort.direction}` : ""}
            onChange={(event) => {
              const [key, direction] = event.target.value.split(":");
              const column = sortableColumns.find(column => column.key === key);
              setSort(column && (direction === "ascending" || direction === "descending")
                ? { key: column.key, direction } : undefined);
            }}>
            <option value="">Sort by</option>
            {sortableColumns.map(({ key, label }) => (
              <optgroup key={key} label={label}>
                <option value={`${key}:ascending`}>{label} · Ascending</option>
                <option value={`${key}:descending`}>{label} · Descending</option>
              </optgroup>
            ))}
          </select>
        </div>
        </div>
      </div>

      <div className="table-responsive">
        <table className={`table align-middle mb-0 ${styles.productTable}`} role="table">
          <thead className={styles.productHeader}>
            <tr>
              {sortableColumns.map(({ key, label }) => {
                const direction = sort?.key === key ? sort.direction : undefined;
                const icon = direction === "ascending" ? "bi-arrow-up"
                  : direction === "descending" ? "bi-arrow-down" : "bi-arrow-down-up";

                return (
                  <th key={key} scope="col" aria-sort={direction}>
                    <button
                      type="button"
                      className="btn btn-sm p-0 border-0 fw-semibold text-nowrap"
                      onClick={() => setSort({ key, direction: direction === "ascending" ? "descending" : "ascending" })}
                    >
                      {label} <i className={`bi ${icon} ms-1`} aria-hidden="true" />
                    </button>
                  </th>
                );
              })}
              <th scope="col">
                <span className="visually-hidden">Actions</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {visibleProducts.map((product) => (
              <tr key={product.id} data-expanded={expandedId === product.id}
                className={product.id === selectedId ? styles.selected : undefined}>
                <th scope="row" className="text-body-secondary fw-medium">
                <div className="d-flex align-items-center justify-content-center gap-2">
                  {product.image_path?.startsWith("/") && !product.image_path.startsWith("//") && (
                    <Image
                      src={product.image_path}
                      alt=""
                      width={48}
                      height={48}
                      className="object-fit-contain flex-shrink-0"
                    />
                  )}

                  <div className="text-start">
                    {product.name}
                    <small className="d-block fw-normal text-body-secondary">
                      SKU {product.sku}
                    </small>
                  </div>
                </div>
              </th>
                <td data-label="Price" className="text-nowrap text-body-secondary">
                  {product.price === null ? "Price pending" : formatProductPrice(product.price)}
                  <button type="button" className={styles.disclosure}
                    aria-label={`Details for ${product.name}`}
                    aria-expanded={expandedId === product.id}
                    aria-controls={`weight-${product.id} sale-${product.id} status-${product.id} actions-${product.id}`}
                    onClick={() => setExpandedId(current => current === product.id ? null : product.id)}>
                    <i className={`bi bi-chevron-${expandedId === product.id ? "up" : "down"}`} aria-hidden="true" />
                  </button>
                </td>
                <td id={`weight-${product.id}`} data-label="Net weight" className="text-nowrap text-body-secondary">
                  {product.net_weight_kg}<span> kg</span>
                </td>
                <td id={`sale-${product.id}`} data-label="Sale type">
                  <span className={`${styles.saleType}`}>
                    {product.sale_type}
                  </span>
                </td>
                <td id={`status-${product.id}`} data-label="Status">
                  <span className={`${theme.status} ${product.isActive ? theme.success : theme.warning}`}>
                    {product.isActive ? "Published" : "Draft"}
                  </span>
                </td>
                <td id={`actions-${product.id}`} className={`text-center ${styles.rowActions}`}>
                  <button type="button" className={styles.editProduct} onClick={() => onSelect(product.id)}>
                    <i className="bi bi-pencil-square" aria-hidden="true" /> Edit product
                  </button>
                  <button
                    type="button"
                    className="btn bg-transparent border-0 d-inline-flex align-items-center px-2 py-1"
                    aria-label={`Actions for ${product.name}`}
                    popoverTarget={`product-actions-${product.id}`}
                    onClick={(event) => {
                      const menu = event.currentTarget.nextElementSibling;
                      if (!(menu instanceof HTMLElement)) return;

                      const bounds = event.currentTarget.getBoundingClientRect();
                      const openAbove = window.innerHeight - bounds.bottom < 110;
                      menu.style.right = `${Math.max(8, window.innerWidth - bounds.right)}px`;
                      menu.style.top = openAbove ? "auto" : `${bounds.bottom + 4}px`;
                      menu.style.bottom = openAbove ? `${window.innerHeight - bounds.top + 4}px` : "auto";
                    }}
                  >
                    <i className="bi bi-three-dots fs-6 text-primary" aria-hidden="true" />
                  </button>
                  <div
                    id={`product-actions-${product.id}`}
                    popover="auto"
                    className="border rounded-3 bg-body shadow p-2"
                    style={{ position: "fixed", inset: "auto", margin: 0, width: "8rem" }}
                  >
                   <div className="d-grid gap-1">
                      <button
                        type="button"
                        className={`btn-sm d-flex align-items-center gap-2 ${styles.actionButton}`}
                        onClick={(event) => {
                          event.currentTarget.closest<HTMLElement>("[popover]")?.hidePopover();
                          onSelect(product.id);
                        }}
                      >
                        <i className="bi bi-pencil-square" aria-hidden="true" />
                        Edit
                      </button>
                    </div>
                  </div>
                </td>
              </tr>
            ))}
            {visibleProducts.length === 0 && (
              <tr>
                <td colSpan={sortableColumns.length + 1} className="text-center text-body-secondary py-4">
                  {products.length === 0
                    ? "No products yet. Add your first product to get started."
                    : "No products match your search and filters."}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
