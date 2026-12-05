import "server-only";
import type { RowDataPacket } from "mysql2";
import { db } from "../db";

interface ProductContent extends RowDataPacket {
  id: number;
  name: string;
  price: string;
  description: string;
  net_weight_kg: string;
  image_path: string;
  sale_type: string;
}

export async function getActiveProducts() {
  const [products] = await db.execute<ProductContent[]>(
    "SELECT id, name, price, description, net_weight_kg, image_path FROM products WHERE is_active = ? ORDER BY name",
    [true],
  );
  return products;
}

export async function getAdminProducts() {
  const [rows] = await db.execute<(ProductContent & {
    sku: string;
    is_active: number;
  })[]>(
    "SELECT id, sku, name, price, description, net_weight_kg, image_path, is_active, sale_type FROM products ORDER BY name, id",
  );

  return rows.map((row) => {
    const price = Math.round(Number(row.price) * 100);
    return {
      id: row.id,
      sku: row.sku,
      image_path: row.image_path,
      name: row.name,
      price: Number.isSafeInteger(price) && price > 0 ? price : null,
      description: row.description,
      net_weight_kg: row.net_weight_kg,
      isActive: Boolean(row.is_active),
      sale_type: row.sale_type,
    };
  });
}

export async function getCatalogProducts() {
  const products = await getActiveProducts();

  return products.map((product) => {
    const imagePath = product.image_path?.trim();
    const price = Math.round(Number(product.price) * 100);

    return {
      id: product.id,
      name: product.name,
      label: Number(product.net_weight_kg) > 0 ? `${product.net_weight_kg} kg` : "",
      description: product.description?.trim() || "Product details coming soon.",
      src: imagePath?.startsWith("/") && !imagePath.startsWith("//") ? imagePath : "/Product-1.png",
      price: Number.isSafeInteger(price) && price > 0 ? price : null,
    };
  });
}
