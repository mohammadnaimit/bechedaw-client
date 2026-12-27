import type { Metadata } from "next";
import OrderDetails from "@/components/dashboard/order-details";

export const metadata: Metadata = { title: "Order Details" };

// Awaits the dynamic `params` promise — opt out of instant-navigation validation.
export const instant = false;

/** Dynamic order details route: /dashboard/user/orders/[id]. */
export default async function OrderDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <OrderDetails orderId={id} />;
}
