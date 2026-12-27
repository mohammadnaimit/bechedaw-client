import type { Metadata } from "next";
import ReceiptView from "@/components/dashboard/receipt-view";

export const metadata: Metadata = { title: "Payment Receipt" };

// Awaits the dynamic `params` promise — opt out of instant-navigation validation.
export const instant = false;

/** Printable receipt for a paid order: /dashboard/user/orders/[id]/receipt. */
export default async function ReceiptPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <ReceiptView orderId={id} />;
}
