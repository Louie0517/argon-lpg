import { Suspense } from "react";
import Loading from "./loading";
import Dashboard from "./Dashboard";

export default function DashboardPage() {
  return (
    <Suspense fallback={<Loading />}>
      <Dashboard />
    </Suspense>
  );
}

