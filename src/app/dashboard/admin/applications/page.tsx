import type { Metadata } from "next";
import SellerApplicationsPanel from "@/components/dashboard/seller-applications";

export const metadata: Metadata = { title: "Seller Applications" };

/** Standalone route kept for old links; the same panel is embedded in /dashboard/admin/sellers. */
export default function SellerApplicationsPage() {
  return <SellerApplicationsPanel />;
}
