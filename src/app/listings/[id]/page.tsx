import type { Metadata } from "next";
import RequireAuth from "@/components/auth/require-auth";
import ListingDetail from "@/components/marketplace/listing-detail";

export const metadata: Metadata = { title: "Listing Details" };

/**
 * The page awaits the dynamic `params` promise before rendering, so opt out
 * of Next 16's instant-navigation validation for this route (same pattern
 * as the dashboard catch-all route).
 */
export const instant = false;

/**
 * Dynamic listing detail route. In Next 16 `params` is a Promise, so the
 * server component awaits it and hands the id to the client data loader.
 */
export default async function ListingDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return (
    <RequireAuth>
      <ListingDetail listingId={id} />
    </RequireAuth>
  );
}
