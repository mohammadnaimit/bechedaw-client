"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import {
  Bell,
  BellOff,
  CheckCheck,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
} from "lucide-react";
import { toast } from "sonner";
import NotificationItem from "@/components/notifications/notification-item";
import { Button } from "@/components/ui/button";
import api, { getErrorMessage } from "@/lib/api";
import {
  safeNotificationLink,
  type AppNotification,
  type NotificationsResponse,
} from "@/lib/notification-types";
import { cn } from "@/lib/utils";
import { useAuth } from "@/providers/auth-provider";

const PAGE_SIZE = 12;

type Filter = "all" | "unread";

/** Skeleton rows shown on first load / filter change. */
function InboxSkeleton() {
  return (
    <div className="divide-y divide-border" aria-label="Loading notifications">
      {[0, 1, 2, 3].map((row) => (
        <div key={row} className="flex gap-3 px-4 py-4">
          <div className="size-8 shrink-0 animate-pulse rounded-full bg-muted" />
          <div className="flex-1 space-y-2 py-0.5">
            <div className="h-3 w-1/3 animate-pulse rounded bg-muted" />
            <div className="h-3 w-4/5 animate-pulse rounded bg-muted" />
            <div className="h-2.5 w-16 animate-pulse rounded bg-muted" />
          </div>
        </div>
      ))}
    </div>
  );
}

/**
 * Full notification inbox at /notifications: All / Unread filters,
 * server-side pagination, mark one read, mark all read, delete and
 * deep-link navigation, reusing the same rows as the navbar bell.
 */
export default function NotificationsInbox() {
  const { user } = useAuth();
  const router = useRouter();

  const [filter, setFilter] = useState<Filter>("all");
  const [page, setPage] = useState(1);
  const [items, setItems] = useState<AppNotification[] | null>(null);
  const [unread, setUnread] = useState(0);
  const [pagination, setPagination] = useState({
    total: 0,
    page: 1,
    limit: PAGE_SIZE,
    pages: 1,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [markingAll, setMarkingAll] = useState(false);

  const reload = useCallback(() => setRefreshKey((key) => key + 1), []);

  useEffect(() => {
    if (!user) return;
    let active = true;
    setLoading(true);
    setError("");

    void (async () => {
      try {
        const { data } = await api.get<NotificationsResponse>("/api/notifications", {
          params: {
            page,
            limit: PAGE_SIZE,
            ...(filter === "unread" ? { unread: "true" } : {}),
          },
        });
        if (!active) return;
        setItems(data.notifications);
        setUnread(data.unreadCount);
        setPagination(data.pagination);
      } catch (err) {
        if (active) setError(getErrorMessage(err));
      } finally {
        if (active) setLoading(false);
      }
    })();

    return () => {
      active = false;
    };
  }, [user, filter, page, refreshKey]);

  function changeFilter(next: Filter) {
    if (next === filter) return;
    setItems(null);
    setError("");
    setFilter(next);
    setPage(1);
  }

  async function handleOpen(notification: AppNotification) {
    const href = safeNotificationLink(notification.link);

    if (!notification.isRead) {
      try {
        await api.patch(`/api/notifications/${notification._id}/read`);
        setUnread((count) => Math.max(0, count - 1));
        setItems((prev) => {
          if (!prev) return prev;
          if (filter === "unread") {
            return prev.filter((item) => item._id !== notification._id);
          }
          return prev.map((item) =>
            item._id === notification._id ? { ...item, isRead: true } : item,
          );
        });
        if (filter === "unread" && !href) reload();
      } catch (err) {
        toast.error(getErrorMessage(err));
      }
    }

    if (href) router.push(href);
  }

  async function handleMarkRead(notification: AppNotification) {
    if (notification.isRead || busyId) return;
    setBusyId(notification._id);
    try {
      await api.patch(`/api/notifications/${notification._id}/read`);
      setUnread((count) => Math.max(0, count - 1));
      setItems((prev) => {
        if (!prev) return prev;
        if (filter === "unread") {
          return prev.filter((item) => item._id !== notification._id);
        }
        return prev.map((item) =>
          item._id === notification._id ? { ...item, isRead: true } : item,
        );
      });
      if (filter === "unread") reload();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setBusyId(null);
    }
  }

  async function handleMarkAll() {
    if (markingAll || unread === 0 || loading) return;
    setMarkingAll(true);
    try {
      await api.patch("/api/notifications/read-all");
      setUnread(0);
      setItems((prev) =>
        prev ? prev.map((item) => ({ ...item, isRead: true })) : prev,
      );
      toast.success("All notifications marked as read.");
      reload();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setMarkingAll(false);
    }
  }

  async function handleDelete(notification: AppNotification) {
    if (busyId) return;
    setBusyId(notification._id);
    try {
      await api.delete(`/api/notifications/${notification._id}`);
      if (!notification.isRead) setUnread((count) => Math.max(0, count - 1));
      toast.success("Notification removed.");

      const remaining = (items?.length ?? 1) - 1;
      setItems((prev) =>
        prev ? prev.filter((item) => item._id !== notification._id) : prev,
      );
      if (remaining === 0 && page > 1) setPage(page - 1);
      else reload();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setBusyId(null);
    }
  }

  const firstLoad = loading && items === null;
  const from =
    pagination.total === 0 ? 0 : (pagination.page - 1) * pagination.limit + 1;
  const to = Math.min(pagination.total, pagination.page * pagination.limit);

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      {/* Heading */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex items-center gap-3">
          <span
            className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary"
            aria-hidden
          >
            <Bell className="size-5" />
          </span>
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Notifications</h1>
            <p className="text-sm text-muted-foreground">
              {unread > 0
                ? `You have ${unread} unread notification${unread === 1 ? "" : "s"}.`
                : "You're all caught up."}
            </p>
          </div>
        </div>

        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => void handleMarkAll()}
          disabled={markingAll || unread === 0 || loading}
        >
          <CheckCheck className="mr-1 size-4" /> Mark all as read
        </Button>
      </div>

      {/* Filters */}
      <div className="mt-6 flex items-center gap-2">
        {(["all", "unread"] as const).map((value) => {
          const active = filter === value;
          return (
            <button
              key={value}
              type="button"
              onClick={() => changeFilter(value)}
              aria-pressed={active}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                active
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-background text-muted-foreground hover:border-primary/40 hover:text-foreground",
              )}
            >
              {value === "all" ? "All" : "Unread"}
              {value === "unread" && unread > 0 && (
                <span
                  className={cn(
                    "rounded-full px-1.5 py-0.5 text-[10px] font-bold leading-none",
                    active
                      ? "bg-primary-foreground/20 text-primary-foreground"
                      : "bg-primary/10 text-primary",
                  )}
                >
                  {unread}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* List card */}
      <div className="mt-4 overflow-hidden rounded-xl border border-border bg-card shadow-sm">
        {firstLoad ? (
          <InboxSkeleton />
        ) : error && items === null ? (
          <div className="flex flex-col items-center gap-3 px-6 py-14 text-center">
            <p className="text-sm text-muted-foreground">{error}</p>
            <Button type="button" variant="outline" size="sm" onClick={reload}>
              <RefreshCw className="mr-1 size-3.5" /> Try again
            </Button>
          </div>
        ) : items && items.length > 0 ? (
          <>
            {error && (
              <p className="border-b border-border bg-destructive/5 px-4 py-2 text-xs text-destructive">
                {error}
              </p>
            )}
            <ul
              className={cn(
                "divide-y divide-border transition-opacity",
                loading && "opacity-60",
              )}
            >
              {items.map((notification) => (
                <NotificationItem
                  key={notification._id}
                  notification={notification}
                  busy={busyId === notification._id}
                  onOpen={(item) => void handleOpen(item)}
                  onMarkRead={(item) => void handleMarkRead(item)}
                  onDelete={(item) => void handleDelete(item)}
                />
              ))}
            </ul>
          </>
        ) : (
          <div className="flex flex-col items-center gap-2 px-6 py-14 text-center">
            <div className="flex size-12 items-center justify-center rounded-full bg-muted">
              <BellOff className="size-6 text-muted-foreground" />
            </div>
            <p className="text-sm font-semibold">
              {filter === "unread"
                ? "No unread notifications"
                : "No notifications yet"}
            </p>
            <p className="max-w-xs text-xs text-muted-foreground">
              {filter === "unread"
                ? "You're all caught up. Switch to All to see your notification history."
                : "Order updates, listing decisions, seller applications and reviews will show up here."}
            </p>
            {filter === "unread" && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="mt-2"
                onClick={() => changeFilter("all")}
              >
                View all notifications
              </Button>
            )}
          </div>
        )}

        {/* Pagination */}
        {items && items.length > 0 && (
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border bg-muted/30 px-4 py-3">
            <p className="text-xs text-muted-foreground">
              Showing <span className="font-medium text-foreground">{from}</span>–
              <span className="font-medium text-foreground">{to}</span> of{" "}
              <span className="font-medium text-foreground">{pagination.total}</span>
            </p>
            {pagination.pages > 1 && (
              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="h-8"
                  onClick={() => setPage((current) => Math.max(1, current - 1))}
                  disabled={loading || page <= 1}
                >
                  <ChevronLeft className="mr-1 size-3.5" /> Previous
                </Button>
                <span className="text-xs text-muted-foreground">
                  Page {pagination.page} of {pagination.pages}
                </span>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="h-8"
                  onClick={() => setPage((current) => current + 1)}
                  disabled={loading || page >= pagination.pages}
                >
                  Next <ChevronRight className="ml-1 size-3.5" />
                </Button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
