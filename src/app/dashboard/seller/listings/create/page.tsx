import type { Metadata } from "next";
import ListingForm from "@/components/dashboard/listing-form";

export const metadata: Metadata = { title: "Create Listing" };

/** /dashboard/seller/listings/create — new listing form. */
export default function CreateListingPage() {
  return <ListingForm mode="create" />;
}
