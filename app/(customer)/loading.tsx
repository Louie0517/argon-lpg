import PageSkeleton from "@/components/loading/PageSkeleton";

export default function CustomerLoading() {
  return (
    <div className="container pb-4" style={{ paddingTop: "calc(var(--customer-navbar-clearance, 5rem) + 1.5rem)" }}>
      <PageSkeleton />
    </div>
  );
}
