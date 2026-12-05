import { Suspense } from "react";
import LoginForm from "@/components/form/LoginForm";

export default function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  return (
    <Suspense fallback={<p role="status">Loading sign-in…</p>}>
      <LoginWithDestination searchParams={searchParams} />
    </Suspense>
  );
}

async function LoginWithDestination({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  return <LoginForm returnToCart={(await searchParams).next === "cart"} />;
}
