/** Shapes returned by the public listings + categories APIs. */
export interface PublicListing {
  _id: string;
  title: string;
  description: string;
  images: string[];
  price: number;
  condition: string;
  location: string;
  status: string;
  isFeatured: boolean;
  views: number;
  createdAt: string;
  categoryId: { _id: string; name: string; image?: string } | string;
  sellerId:
    | { _id: string; name: string; image?: string; businessName?: string; address?: string }
    | string;
}

export interface PublicCategory {
  _id: string;
  name: string;
  description?: string;
  image?: string;
  isActive?: boolean;
  listingCount?: number;
}

export interface ListingsPagination {
  total: number;
  page: number;
  limit: number;
  pages: number;
}

export const CONDITION_OPTIONS = ["new", "like-new", "used", "refurbished"] as const;
export const SORT_OPTIONS = [
  { value: "newest", label: "Newest first" },
  { value: "price_asc", label: "Price: low to high" },
  { value: "price_desc", label: "Price: high to low" },
  { value: "popular", label: "Most viewed" },
] as const;

export function categoryName(category: PublicListing["categoryId"]): string {
  return typeof category === "object" && category ? category.name : "";
}

export function categoryIdOf(category: PublicListing["categoryId"]): string {
  return typeof category === "object" && category ? category._id : category;
}

export function sellerOf(seller: PublicListing["sellerId"]) {
  return typeof seller === "object" && seller ? seller : null;
}

export function conditionLabel(condition: string): string {
  return condition
    .split("-")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}
