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

/* ------------------------------------------------------------------ */
/* Listing detail + seller trust profile                               */
/* ------------------------------------------------------------------ */

/** Public seller profile embedded in GET /api/listings/:id. */
export interface ListingSeller {
  _id: string;
  name: string;
  image?: string;
  businessName?: string;
  businessDescription?: string;
  address?: string;
  sellerStatus?: string;
  createdAt?: string;
}

/** Full listing document returned by GET /api/listings/:id. */
export interface ListingDetailData extends Omit<PublicListing, "categoryId" | "sellerId"> {
  categoryId:
    | { _id: string; name: string; image?: string; description?: string }
    | string;
  sellerId: ListingSeller | string;
}

/** A single buyer review (GET /api/reviews/seller/:sellerId, /listing/:id). */
export interface ListingReview {
  _id: string;
  rating: number;
  comment: string;
  createdAt: string;
  reviewerId?: { _id?: string; name: string; image?: string } | string;
  listingId?: { _id?: string; title: string; images?: string[] } | string;
}

export interface SellerReviewSummary {
  averageRating: number;
  totalReviews: number;
  breakdown?: Record<string, number>;
}

/** Aggregated seller rating + recent reviews from the reviews API. */
export interface SellerReviewsResponse {
  summary: SellerReviewSummary;
  reviews: ListingReview[];
  pagination?: ListingsPagination;
}

export function sellerDetailOf(
  seller: ListingDetailData["sellerId"],
): ListingSeller | null {
  return typeof seller === "object" && seller ? seller : null;
}

export function sellerIdOf(listing: ListingDetailData): string {
  const seller = sellerDetailOf(listing.sellerId);
  return seller?._id ?? (typeof listing.sellerId === "string" ? listing.sellerId : "");
}

/** Display name for a populated or raw reviewer reference. */
export function reviewerName(review: ListingReview): string {
  return typeof review.reviewerId === "object" && review.reviewerId
    ? review.reviewerId.name
    : "Verified buyer";
}
