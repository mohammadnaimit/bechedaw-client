"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { Bell, BellOff, CheckCheck, RefreshCw } from "lucide-react";
import { toast } from "sonner";
import NotificationItem from "@/components/notifications/notification-item";
import { Button } from "@/components/ui/button";
import api, { getErrorMessage } from "@/lib/api";
import {
  safeNotificationLink,
  type AppNotification,
  type NotificationsResponse,
} from "@/lib/notification-types";
import { useAuth } from "@/providers/auth-provider";

const POLL_INTERVAL_MS = 60_000;
const DROPDOWN_LIMIT = 8;

/**
 * Navbar notification bell: shows the unread badge (polled every minute and
 * refreshed on window focus), a dropdown with the latest notifications, and
 * mark-one / mark-all-read / delete actions. Clicking an item marks it read
 * and follows its in-app deep link when present.
 */
export default function NotificationBell() {
  const { user } = useAuth();
  const router = useRouter();

  const [open, setOpen] = useState(false);
  const [items, setItems] = useState<AppNotification[]>([]);
  const [unread, setUnread] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [markingAll, setMarkingAll] = useState(false);

  const containerRef = useRef<HTMLDivElement>(null);
  const requestSeq = useRef(0);

  const refreshUnread = useCallback(async () => {
    try {
      const { data } = await api.get<{ count: number }>("/api/notifications/unread-count");
      setUnread(data.count);
    } catch {
      /* keep the last known badge count — the next poll retries */
    }
  }, []);

  const loadLatest = useCallback(async () => {
    const seq = ++requestSeq.current;
    setLoading(true);
    setError("");
    try {
      const { data } = await api.get<NotificationsResponse>("/api/notifications", {
        params: { limit: DROPDOWN_LIMIT },
      });
      if (seq !== requestSeq.current) return;
      setItems(data.notifications);
      setUnread(data.unreadCount);
    } catch (err) {
      if (seq === requestSeq.current) setError(getErrorMessage(err));
    } finally {
      if (seq === requestSeq.current) setLoading(false);
    }
  }, []);

  // Reset + poll the unread badge whenever the signed-in user changes.
  useEffect(() => {
    requestSeq.current += 1;
    setOpen(false);
    setItems([]);
    setUnread(0);
    setError("");
    setBusyId(null);
    if (!user) return;

    void refreshUnread();
    const timer = window.setInterval(() => {
      if (document.visibilityState === "visible") void refreshUnread();
    }, POLL_INTERVAL_MS);
    const handleFocus = () => void refreshUnread();
    window.addEventListener("focus", handleFocus);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener("focus", handleFocus);
    };
  }, [user, refreshUnread]);

  // Load the latest notifications each time the dropdown opens.
  useEffect(() => {
    if (open) void loadLatest();
  }, [open, loadLatest]);

  // Close on outside click or Escape.
  useEffect(() => {
    if (!open) return;
    const handlePointerDown = (event: PointerEvent) => {
      if (!containerRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  async function markRead(notification: AppNotification): Promise<boolean> {
    if (notification.isRead) return true;
    try {
      await api.patch(`/api/notifications/${notification._id}/read`);
      setItems((prev) =>
        prev.map((item) =>
          item._id === notification._id ? { ...item, isRead: true } : item,
        ),
      );
      setUnread((count) => Math.max(0, count - 1));
      return true;
    } catch (err) {
      toast.error(getErrorMessage(err));
      return false;
    }
  }

  async function handleMarkRead(notification: AppNotification) {
    if (busyId) return;
    setBusyId(notification._id);
    await markRead(notification);
    setBusyId(null);
  }

  async function handleOpen(notification: AppNotification) {
    await markRead(notification);
    const href = safeNotificationLink(notification.link);
    if (href) {
      setOpen(false);
      router.push(href);
    }
  }

  async function handleMarkAll() {
    if (markingAll || unread === 0 || loading) return;
    setMarkingAll(true);
    try {
      await api.patch("/api/notifications/read-all");
      setItems((prev) => prev.map((item) => ({ ...item, isRead: true })));
      setUnread(0);
      toast.success("All notifications marked as read.");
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
      setItems((prev) => prev.filter((item) => item._id !== notification._id));
      if (!notification.isRead) setUnread((count) => Math.max(0, count - 1));
      toast.success("Notification removed.");
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setBusyId(null);
    }
  }

  if (!user) return null;

  const badgeText = unread > 99 ? "99+" : String(unread);

  return (
    <div ref={containerRef} className="relative">
      <Button
        type="button"
        variant="ghost"
        size="icon"
        onClick={() => setOpen((value) => !value)}
        aria-label={
          unread > 0 ? `Notifications, ${unread} unread` : "Notifications"
        }
        aria-haspopup="dialog"
        aria-expanded={open}
        className="relative"
      >
        <Bell className="size-5" />
        {unread > 0 && (
          <span
            className="absolute -right-0.5 -top-0.5 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-destructive px-1 text-[10px] font-bold leading-none text-white ring-2 ring-background"
            aria-hidden
          >
            {badgeText}
          </span>
        )}
      </Button>

      {open && (
        <div
          role="dialog"
          aria-label="Notifications"
          className="absolute right-0 top-full z-50 mt-2 w-[min(calc(100vw-1.5rem),380px)] overflow-hidden rounded-xl border border-border bg-background text-foreground shadow-xl"
        >
          {/* Header */}
          <div className="flex items-center justify-between gap-2 border-b border-border px-4 py-3">
            <div className="flex items-center gap-2">
              <h2 className="text-sm font-semibold">Notifications</h2>
              {unread > 0 && (
                <span className="rounded-full bg-primary/10 px-2 py-0.5 text-[11px] font-semibold text-primary">
                  {unread} new
                </span>
              )}
            </div>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="h-7 px-2 text-xs"
              onClick={() => void handleMarkAll()}
              disabled={markingAll || unread === 0 || loading}
            >
              <CheckCheck className="mr-1 size-3.5" /> Mark all read
            </Button>
          </div>

          {/* Body */}
          <div className="max-h-[min(420px,60vh)] overflow-y-auto">
            {loading && items.length === 0 ? (
              <div className="space-y-4 p-4" aria-label="Loading notifications">
                {[0, 1, 2].map((row) => (
                  <div key={row} className="flex gap-3">
                    <div className="size-8 shrink-0 animate-pulse rounded-full bg-muted" />
                    <div className="flex-1 space-y-2 py-0.5">
                      <div className="h-3 w-2/3 animate-pulse rounded bg-muted" />
                      <div className="h-3 w-full animate-pulse rounded bg-muted" />
                    </div>
                  </div>
                ))}
              </div>
            ) : error && items.length === 0 ? (
              <div className="flex flex-col items-center gap-3 px-6 py-10 text-center">
                <p className="text-sm text-muted-foreground">{error}</p>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => void loadLatest()}
                >
                  <RefreshCw className="mr-1 size-3.5" /> Try again
                </Button>
              </div>
            ) : items.length === 0 ? (
              <div className="flex flex-col items-center gap-2 px-6 py-10 text-center">
                <div className="flex size-10 items-center justify-center rounded-full bg-muted">
                  <BellOff className="size-5 text-muted-foreground" />
                </div>
                <p className="text-sm font-medium">You&apos;re all caught up</p>
                <p className="text-xs text-muted-foreground">
                  Order updates, listing decisions and reviews will show up here.
                </p>
              </div>
            ) : (
              <ul className="divide-y divide-border">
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
            )}
          </div>

          {error && items.length > 0 && (
            <p className="border-t border-border bg-destructive/5 px-4 py-2 text-xs text-destructive">
              {error}
            </p>
          )}

          {/* Footer */}
          <div className="border-t border-border bg-muted/30 px-2 py-1.5">
            <Button
              variant="ghost"
              size="sm"
              className="w-full text-xs"
              asChild
              onClick={() => setOpen(false)}
            >
              <Link href="/notifications">View all notifications</Link>
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
