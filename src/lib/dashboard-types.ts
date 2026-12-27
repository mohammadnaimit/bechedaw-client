/** One entry of the order status timeline. */
export interface OrderStatusEvent {
  status: string;
  at: string;
  by: string;
}

/** Payment transaction record returned with order details. */
export interface OrderPaymentRecord {
  _id: string;
  transactionId: string;
  amount: number;
  method: string;
  status: string;
  createdAt: string;
}

/** Review left on an order (one per delivered order). */
export interface OrderReviewRecord {
  _id: string;
  rating: number;
  comment: string;
  createdAt: string;
}

/** Shared order shape returned by /api/orders and /api/analytics endpoints. */
export interface DashboardOrder {
  _id: string;
  listingId?: string;
  amount: number;
  status: string;
  paymentStatus: string;
  listingTitle: string;
  listingImage: string;
  shippingAddress: string;
  createdAt: string;
  updatedAt?: string;
  statusHistory?: OrderStatusEvent[];
  buyerId?: { _id?: string; name: string; email?: string; image?: string } | string;
  sellerId?: { _id?: string; name: string; email?: string; businessName?: string; image?: string; phone?: string } | string;
}

/** GET /api/orders/:id response. */
export interface OrderDetailsResponse {
  success: boolean;
  order: DashboardOrder;
  payments: OrderPaymentRecord[];
  review: OrderReviewRecord | null;
}

/** A review written by the signed-in buyer (GET /api/reviews/mine). */
export interface MyReview {
  _id: string;
  orderId?: string;
  rating: number;
  comment: string;
  createdAt: string;
  listingId?: { _id?: string; title: string; images?: string[] } | string;
  sellerId?: { _id?: string; name: string; businessName?: string; image?: string } | string;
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
    wishlistCount: number;
    unreadNotifications: number;
  };
  recentOrders: DashboardOrder[];
  recentReviews: MyReview[];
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

export function formatDateTime(value: string): string {
  return new Date(value).toLocaleString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

/** Returns the display name of an order's counterparty (populated or raw id). */
export function partyName(party: DashboardOrder["sellerId"] | DashboardOrder["buyerId"]): string {
  if (party && typeof party === "object") return party.name;
  return "";
}

/** Short human-friendly reference for an order id. */
export function shortOrderId(id: string): string {
  return id.slice(-8).toUpperCase();
}
