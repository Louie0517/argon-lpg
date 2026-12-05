import { Suspense } from "react";
import Loading from "./loading";
import AdminProducts from "./AdminProducts";

export default function AdminProductsPage() {
  return (
    <Suspense fallback={<Loading />}>
      <AdminProducts />
    </Suspense>
  );
}

