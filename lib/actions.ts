"use server";

import type { ResultSetHeader } from "mysql2";
import { revalidatePath } from "next/cache";
import { ADMIN_DASHBOARD_PATH, ADMIN_INVENTORY_PATH, ADMIN_PRODUCT_PATH } from "@/lib/admin-routes";
import { requireAdmin } from "@/lib/auth/admin";
import { db } from "@/lib/db";
import { isDuplicateEntry } from "@/lib/db/errors";
import { saleTypes } from "./saleTypes";

type SaveResult = { ok: boolean; message: string } | null;

export async function updateProduct(_previous: SaveResult, form: FormData): Promise<SaveResult> {
  await requireAdmin();

  const text = (key: string) => {
    const value = form.get(key);
    return typeof value === "string" ? value.trim() : "";
  };
  const id = Number(text("id"));
  const name = text("name");
  const sku = text("sku");
  const price = text("price");
  const weight = text("weight");
  const description = text("description");
  const imagePath = text("imagePath");
  const saleType = text("saleType");
  const published = form.get("published") === "on";

  if (!Number.isSafeInteger(id) || id < 0 || !name || name.length > 150 || !sku || sku.length > 50) {
    return { ok: false, message: "Enter a product name and SKU within the field limits." };
  }
  if (!/^\d{1,8}(\.\d{1,2})?$/.test(price) || (published && Number(price) <= 0)) {
    return { ok: false, message: "Enter a valid price with up to two decimal places. Published products need a price above zero." };
  }
  if (!/^\d{1,4}(\.\d{1,2})?$/.test(weight) || Number(weight) <= 0) {
    return { ok: false, message: "Enter a positive weight below 10,000 kg with up to two decimal places." };
  }
  if (saleType && !saleTypes.some(({ value }) => value === saleType)) {
    return { ok: false, message: "Choose a valid sale type." };
  }
  if (description.length > 4000 || imagePath.length > 255 ||
      (imagePath && !/^\/(?:[\w-]+\/)*[\w.-]+\.(png|jpe?g|webp|gif|avif)$/i.test(imagePath))) {
    return { ok: false, message: "Use a local image path like /Product-4.png and a description of up to 4,000 characters." };
  }

  try {
    const values = [name, sku, price, weight, description || null, imagePath || null, saleType || null, published];
    const [result] = await db.execute<ResultSetHeader>(id
      ? "UPDATE products SET name = ?, sku = ?, price = ?, net_weight_kg = ?, description = ?, image_path = ?, sale_type = ?, is_active = ? WHERE id = ?"
      : "INSERT INTO products (name, sku, price, net_weight_kg, description, image_path, sale_type, is_active) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
    id ? [...values, id] : values);
    if (!result.affectedRows) return { ok: false, message: "No changes were saved for this product." };
  } catch (error) {
    return { ok: false, message: isDuplicateEntry(error) ? "That SKU is already in use." : "Could not save the product. Try again." };
  }

  revalidatePath(ADMIN_PRODUCT_PATH);
  revalidatePath(ADMIN_INVENTORY_PATH);
  revalidatePath(ADMIN_DASHBOARD_PATH);
  revalidatePath("/products");
  return { ok: true, message: id ? "Product saved." : "Product added." };
}
