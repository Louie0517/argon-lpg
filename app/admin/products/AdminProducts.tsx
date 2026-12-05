import Navbar from "@/components/navbar/Navbar";
import { connection } from "next/server";
import { requireAdmin, signOutAdmin } from "@/lib/auth/admin";
import { getAdminProducts } from "@/lib/admin/products";
import ProductManagement from "./ProductManagement";
import theme from "../AdminTheme.module.css";

export default async function AdminProducts() {
  await connection();
  const session = await requireAdmin();
  const products = await getAdminProducts();

  return (
    <>
      <Navbar admin={{ full_name: session.user?.name?.trim() || "Admin account", signOutAction: signOutAdmin }} />
      <main className={theme.content}>
        <ProductManagement products={products} />
      </main>
    </>
  );
}
