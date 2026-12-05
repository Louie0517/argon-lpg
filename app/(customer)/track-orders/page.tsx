import CustomerOrders, { type OrderSearchParams } from "../my-orders/CustomerOrders";

export default function TrackOrdersPage({ searchParams }: { searchParams: OrderSearchParams }) {
  return <CustomerOrders searchParams={searchParams} tracking />;
}
