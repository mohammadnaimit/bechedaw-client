/** Listing shape returned by the listings API (mine/public/detail). */
export interface SellerListing {
  _id: string;
  title: string;
  description: string;
  images: string[];
  price: number;
  condition: string;
  location: string;
  status: "pending" | "approved" | "rejected" | "sold" | "active";
  isFeatured: boolean;
  views: number;
  createdAt: string;
  categoryId: { _id: string; name: string; image?: string } | string;
  sellerId?: { _id?: string; name: string; businessName?: string; image?: string } | string;
}

export interface CategoryOption {
  _id: string;
  name: string;
}

export interface SellerAnalytics {
  kpis: {
    totalSales: number;
    revenue: number;
    paidSales: number;
    pendingShipments: number;
    delivered: number;
    totalListings: number;
    active: number;
    pending: number;
    sold: number;
    views: number;
    totalReviews: number;
    averageRating: number;
    unreadNotifications: number;
  };
  monthly: { month: string; revenue: number; orders: number }[];
  recentOrders: Array<{
    _id: string;
    amount: number;
    status: string;
    paymentStatus: string;
    listingTitle: string;
    createdAt: string;
    buyerId?: { name: string } | string;
  }>;
}

export interface ListingInput {
  title: string;
  description: string;
  images: string[];
  price: number;
  categoryId: string;
  condition: string;
  location: string;
}

export const LISTING_CONDITIONS = ["new", "like-new", "used", "refurbished"] as const;

export function statusBadgeClass(status: string): string {
  switch (status) {
    case "approved":
    case "active":
    case "sold":
      return "border-green-500/40 bg-green-500/10 text-green-700 dark:text-green-400";
    case "pending":
      return "border-amber-500/40 bg-amber-500/10 text-amber-700 dark:text-amber-400";
    case "rejected":
      return "border-destructive/40 bg-destructive/10 text-destructive";
    default:
      return "";
  }
}
