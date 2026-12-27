import type { Metadata } from "next";
import ListingForm from "@/components/dashboard/listing-form";

export const metadata: Metadata = { title: "Edit Listing" };

// Awaits the dynamic `params` promise — opt out of instant-navigation validation.
export const instant = false;

/** /dashboard/seller/listings/[id]/edit — edit an existing listing. */
export default async function EditListingPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <ListingForm mode="edit" listingId={id} />;
}
