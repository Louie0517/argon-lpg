"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { changeCartQuantity } from "@/lib/cart";

export default function AddToCartButton({ id, className }: { id: number; className: string }) {
  const router = useRouter();
  const [failed, setFailed] = useState(false);

  return (
    <>
      <button type="button" className={className} onClick={() => {
        if (changeCartQuantity(id, 1)) router.push("/cart");
        else setFailed(true);
      }}>
        <i className="bi bi-cart3 me-2" aria-hidden="true" />
        Add to cart
      </button>
      {failed && <p className="small text-danger mt-2 mb-0" role="status">Your browser could not save the cart.</p>}
    </>
  );
}
