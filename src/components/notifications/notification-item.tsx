"use client";

import {
  ArrowUpRight,
  BadgeCheck,
  Ban,
  Check,
  CircleX,
  CreditCard,
  Info,
  MessageCircle,
  ShieldCheck,
  ShoppingBag,
  Star,
  Store,
  Trash2,
  Truck,
  type LucideIcon,
} from "lucide-react";
import { formatRelativeTime, type AppNotification, type NotificationType } from "@/lib/notification-types";
import { cn } from "@/lib/utils";

const TYPE_META: Record<NotificationType, { icon: LucideIcon; tone: string }> = {
  listing_approved: {
    icon: BadgeCheck,
    tone: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
  },
  listing_rejected: {
    icon: CircleX,
    tone: "bg-red-500/10 text-red-600 dark:text-red-400",
  },
  seller_application_approved: {
    icon: ShieldCheck,
    tone: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
  },
  seller_application_rejected: {
    icon: Store,
    tone: "bg-red-500/10 text-red-600 dark:text-red-400",
  },
  order_placed: {
    icon: ShoppingBag,
    tone: "bg-blue-500/10 text-blue-600 dark:text-blue-400",
  },
  payment_success: {
    icon: CreditCard,
    tone: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
  },
  order_status_changed: {
    icon: Truck,
    tone: "bg-blue-500/10 text-blue-600 dark:text-blue-400",
  },
  review_received: {
    icon: Star,
    tone: "bg-amber-500/10 text-amber-600 dark:text-amber-400",
  },
  user_banned: {
    icon: Ban,
    tone: "bg-red-500/10 text-red-600 dark:text-red-400",
  },
  new_message: {
    icon: MessageCircle,
    tone: "bg-violet-500/10 text-violet-600 dark:text-violet-400",
  },
  system: {
    icon: Info,
    tone: "bg-muted text-muted-foreground",
  },
};

/**
 * One notification row shared by the header bell dropdown and the
 * /notifications inbox: type icon, title, message, relative time and
 * compact mark-read / delete actions. The row body opens the deep link
 * (and marks the notification as read).
 */
export default function NotificationItem({
  notification,
  onOpen,
  onMarkRead,
  onDelete,
  busy = false,
}: {
  notification: AppNotification;
  onOpen: (notification: AppNotification) => void;
  onMarkRead?: (notification: AppNotification) => void;
  onDelete?: (notification: AppNotification) => void;
  busy?: boolean;
}) {
  const meta = TYPE_META[notification.type] ?? TYPE_META.system;
  const Icon = meta.icon;
  const hasLink = Boolean(notification.link?.trim());
  const unread = !notification.isRead;

  return (
    <li
      className={cn(
        "flex items-start gap-3 px-4 py-3 transition-colors",
        unread ? "bg-primary/[0.04] hover:bg-primary/[0.07]" : "hover:bg-muted/50",
      )}
    >
      <span
        className={cn(
          "mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-full",
          meta.tone,
        )}
        aria-hidden
      >
        <Icon className="size-4" />
      </span>

      <button
        type="button"
        onClick={() => onOpen(notification)}
        className="min-w-0 flex-1 rounded-md text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
      >
        <span className="flex items-start gap-2">
          <span
            className={cn(
              "text-sm leading-snug",
              unread ? "font-semibold" : "font-medium text-muted-foreground",
            )}
          >
            {notification.title}
          </span>
          {unread && (
            <>
              <span className="mt-1.5 size-2 shrink-0 rounded-full bg-primary" aria-hidden />
              <span className="sr-only">(unread)</span>
            </>
          )}
        </span>
        <span className="mt-0.5 line-clamp-2 block text-xs leading-relaxed text-muted-foreground">
          {notification.message}
        </span>
        <span className="mt-1 flex items-center gap-1.5 text-[11px] text-muted-foreground">
          <time dateTime={notification.createdAt}>{formatRelativeTime(notification.createdAt)}</time>
          {hasLink && (
            <span className="inline-flex items-center gap-0.5 font-medium text-primary">
              <ArrowUpRight className="size-3" aria-hidden /> View details
            </span>
          )}
        </span>
      </button>

      {(onMarkRead || onDelete) && (
        <div className="flex shrink-0 flex-col items-center gap-1">
          {unread && onMarkRead && (
            <button
              type="button"
              onClick={() => onMarkRead(notification)}
              disabled={busy}
              title="Mark as read"
              aria-label={`Mark "${notification.title}" as read`}
              className="flex size-7 items-center justify-center rounded-md text-muted-foreground transition hover:bg-emerald-500/10 hover:text-emerald-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50"
            >
              <Check className="size-3.5" />
            </button>
          )}
          {onDelete && (
            <button
              type="button"
              onClick={() => onDelete(notification)}
              disabled={busy}
              title="Delete notification"
              aria-label={`Delete "${notification.title}"`}
              className="flex size-7 items-center justify-center rounded-md text-muted-foreground transition hover:bg-destructive/10 hover:text-destructive focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50"
            >
              <Trash2 className="size-3.5" />
            </button>
          )}
        </div>
      )}
    </li>
  );
}
