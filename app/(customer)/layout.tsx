import { Suspense, type ReactNode } from "react";
import { connection } from "next/server";
import { auth } from "@/auth";
import Navbar from "@/components/navbar/Navbar";

export default function CustomerLayout({ children }: { children: ReactNode }) {
  return (
    <div className="customer-layout">
      <Suspense fallback={<Navbar />}>
        <SessionNavBar />
      </Suspense>
      <div className="customer-page">{children}</div>
    </div>
  );
}

async function SessionNavBar() {
  await connection();
  const session = await auth();
  return <Navbar signedIn={Boolean(session?.user)} userName={session?.user?.name?.trim()} />;
}
