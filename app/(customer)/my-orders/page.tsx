import CustomerOrders, { type OrderSearchParams } from "./CustomerOrders";

export default function MyOrdersPage({ searchParams }: { searchParams: OrderSearchParams }) {
  return <CustomerOrders searchParams={searchParams} />;
}
