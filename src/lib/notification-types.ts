/** Shapes + helpers for in-app notifications (bell dropdown + inbox page). */

export type NotificationType =
  | "listing_approved"
  | "listing_rejected"
  | "seller_application_approved"
  | "seller_application_rejected"
  | "order_placed"
  | "payment_success"
  | "order_status_changed"
  | "review_received"
  | "user_banned"
  | "new_message"
  | "system";

/** One notification as returned by GET /api/notifications. */
export interface AppNotification {
  _id: string;
  userId: string;
  type: NotificationType;
  title: string;
  message: string;
  isRead: boolean;
  /** Optional in-app deep link, e.g. "/dashboard/user/orders". */
  link?: string;
  createdAt: string;
  updatedAt?: string;
}

/** Response body of GET /api/notifications. */
export interface NotificationsResponse {
  success: boolean;
  notifications: AppNotification[];
  unreadCount: number;
  pagination: {
    total: number;
    page: number;
    limit: number;
    pages: number;
  };
}

/**
 * Only same-origin, absolute-in-app paths are treated as links, so a
 * notification can never redirect the user to an external or protocol URL.
 */
export function safeNotificationLink(link?: string | null): string | null {
  const value = link?.trim();
  if (!value) return null;
  if (!value.startsWith("/") || value.startsWith("//")) return null;
  return value;
}

/** "Just now", "5m ago", "3h ago", "2d ago", then a short date. */
export function formatRelativeTime(iso: string, now: number = Date.now()): string {
  const time = new Date(iso).getTime();
  if (Number.isNaN(time)) return "";

  const diffSeconds = Math.max(0, Math.floor((now - time) / 1000));
  if (diffSeconds < 45) return "Just now";

  const diffMinutes = Math.floor(diffSeconds / 60);
  if (diffMinutes < 60) return `${diffMinutes}m ago`;

  const diffHours = Math.floor(diffMinutes / 60);
  if (diffHours < 24) return `${diffHours}h ago`;

  const diffDays = Math.floor(diffHours / 24);
  if (diffDays < 7) return `${diffDays}d ago`;

  return new Date(time).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}
