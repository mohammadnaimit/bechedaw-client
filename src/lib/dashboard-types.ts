/** Shared order shape returned by /api/orders and /api/analytics endpoints. */
export interface DashboardOrder {
  _id: string;
  amount: number;
  status: string;
  paymentStatus: string;
  listingTitle: string;
  listingImage: string;
  shippingAddress: string;
  createdAt: string;
  buyerId?: { _id: string; name: string; email?: string; image?: string } | string;
  sellerId?: { _id: string; name: string; businessName?: string; image?: string } | string;
}

export interface UserAnalytics {
  kpis: {
    totalOrders: number;
    totalSpent: number;
    paidOrders: number;
    pendingOrders: number;
    delivered: number;
    reviewsWritten: number;
    averageRating: number;
    unreadNotifications: number;
  };
  recentOrders: DashboardOrder[];
}

export function formatTaka(amount: number): string {
  return `Tk ${amount.toLocaleString("en-US")}`;
}

export function formatDate(value: string): string {
  return new Date(value).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

/** Returns the display name of an order's counterparty (populated or raw id). */
export function partyName(party: DashboardOrder["sellerId"] | DashboardOrder["buyerId"]): string {
  if (party && typeof party === "object") return party.name;
  return "";
}
