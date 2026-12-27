"use client";

import { useEffect, useState } from "react";
import {
  Ban,
  BadgeCheck,
  CalendarDays,
  Mail,
  MapPin,
  Phone,
  RefreshCw,
  ShoppingBag,
  Star,
  Store,
  Wallet,
} from "lucide-react";
import { OrderStatusBadge, PaymentStatusBadge } from "@/components/dashboard/status-badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import api, { getErrorMessage } from "@/lib/api";
import type { AdminUserDetails } from "@/lib/admin-types";
import { formatDate, formatTaka, shortOrderId } from "@/lib/dashboard-types";
import { listingStatusBadgeClass } from "@/lib/admin-utils";

const ROLE_LABEL: Record<string, string> = { admin: "Admin", seller: "Seller", user: "Buyer" };

function initials(name: string) {
  return name
    .split(" ")
    .map((part) => part[0])
    .filter(Boolean)
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

/**
 * Admin "View details" dialog for one account. Loads GET /api/users/:id and
 * shows profile info, buyer orders, seller sales summary and listings.
 */
export default function UserDetailsDialog({
  userId,
  onClose,
}: {
  userId: string | null;
  onClose: () => void;
}) {
  const [data, setData] = useState<AdminUserDetails | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [tick, setTick] = useState(0);

  useEffect(() => {
    if (!userId) {
      setData(null);
      setError("");
      return;
    }
    let active = true;
    setLoading(true);
    setError("");
    void (async () => {
      try {
        const response = await api.get<AdminUserDetails>(`/api/users/${userId}`);
        if (active) setData(response.data);
      } catch (err) {
        if (active) setError(getErrorMessage(err));
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [userId, tick]);

  const user = data?.user;
  const sales = data?.sales;

  return (
    <Dialog open={!!userId} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>Account details</DialogTitle>
          <DialogDescription>
            Profile, orders and selling activity for this account.
          </DialogDescription>
        </DialogHeader>

        {loading ? (
          <div className="space-y-3">
            <div className="h-20 animate-pulse rounded-2xl bg-muted" />
            <div className="h-28 animate-pulse rounded-2xl bg-muted" />
            <div className="h-28 animate-pulse rounded-2xl bg-muted" />
          </div>
        ) : error || !data || !user ? (
          <div className="flex flex-col items-center py-10 text-center">
            <p className="text-sm text-muted-foreground">{error || "Account not found."}</p>
            <Button variant="outline" size="sm" className="mt-4 rounded-full" onClick={() => setTick((t) => t + 1)}>
              <RefreshCw className="size-3.5" /> Try again
            </Button>
          </div>
        ) : (
          <div className="space-y-5">
            {/* Identity */}
            <div className="flex flex-wrap items-start gap-4 rounded-2xl bg-secondary/50 p-4">
              <Avatar className="size-14 ring-2 ring-primary/15">
                <AvatarImage src={user.image || undefined} alt={user.name} />
                <AvatarFallback className="bg-primary/10 text-base font-bold text-primary">
                  {initials(user.name)}
                </AvatarFallback>
              </Avatar>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="text-lg font-bold">{user.name}</p>
                  <Badge variant="outline" className="rounded-full capitalize">
                    {ROLE_LABEL[user.role] ?? user.role}
                  </Badge>
                  {user.sellerStatus && user.role !== "user" && (
                    <Badge
                      variant="outline"
                      className={`rounded-full capitalize ${listingStatusBadgeClass(user.sellerStatus)}`}
                    >
                      {user.sellerStatus}
                    </Badge>
                  )}
                  {user.isBanned && (
                    <Badge variant="destructive" className="rounded-full">
                      <Ban className="mr-1 size-3" /> Banned
                    </Badge>
                  )}
                </div>
                <div className="mt-2 grid gap-1 text-sm text-muted-foreground sm:grid-cols-2">
                  <span className="flex items-center gap-1.5">
                    <Mail className="size-3.5 shrink-0" /> {user.email}
                  </span>
                  <span className="flex items-center gap-1.5">
                    <Phone className="size-3.5 shrink-0" /> {user.phone || "—"}
                  </span>
                  <span className="flex items-center gap-1.5 sm:col-span-2">
                    <MapPin className="size-3.5 shrink-0" /> {user.address || "—"}
                  </span>
                  <span className="flex items-center gap-1.5">
                    <CalendarDays className="size-3.5 shrink-0" /> Joined {formatDate(user.createdAt)}
                  </span>
                  <span className="flex items-center gap-1.5">
                    <Store className="size-3.5 shrink-0" />{" "}
                    {user.businessName || "No business name"}
                  </span>
                </div>
              </div>
            </div>

            {user.businessDescription && (
              <p className="rounded-xl border p-3 text-sm text-muted-foreground">
                {user.businessDescription}
              </p>
            )}

            {/* Seller stats */}
            {(user.role === "seller" || (sales?.totalSales ?? 0) > 0) && sales && (
              <div>
                <p className="mb-2 flex items-center gap-1.5 text-sm font-semibold">
                  <Wallet className="size-4 text-primary" /> Selling activity
                </p>
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                  <div className="rounded-xl border p-3">
                    <p className="text-[11px] uppercase tracking-wide text-muted-foreground">Revenue</p>
                    <p className="font-extrabold">{formatTaka(sales.revenue)}</p>
                  </div>
                  <div className="rounded-xl border p-3">
                    <p className="text-[11px] uppercase tracking-wide text-muted-foreground">Sales</p>
                    <p className="font-extrabold">{sales.totalSales}</p>
                  </div>
                  <div className="rounded-xl border p-3">
                    <p className="text-[11px] uppercase tracking-wide text-muted-foreground">Shipments due</p>
                    <p className="font-extrabold">{sales.pendingShipments}</p>
                  </div>
                  <div className="rounded-xl border p-3">
                    <p className="flex items-center gap-1 text-[11px] uppercase tracking-wide text-muted-foreground">
                      Rating <Star className="size-3 fill-saffron text-saffron" />
                    </p>
                    <p className="font-extrabold">
                      {sales.averageRating > 0 ? `${sales.averageRating}★` : "—"}{" "}
                      <span className="text-xs font-normal text-muted-foreground">
                        ({sales.totalReviews})
                      </span>
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* Listings */}
            {data.listings.length > 0 && (
              <div>
                <p className="mb-2 flex items-center gap-1.5 text-sm font-semibold">
                  <Store className="size-4 text-primary" /> Listings ({data.listings.length})
                </p>
                <div className="divide-y rounded-xl border">
                  {data.listings.slice(0, 6).map((listing) => (
                    <div key={listing._id} className="flex flex-wrap items-center gap-2 p-3 text-sm">
                      <div className="min-w-0 flex-1">
                        <p className="truncate font-medium">{listing.title}</p>
                        <p className="text-xs text-muted-foreground">
                          {typeof listing.categoryId === "object" && listing.categoryId
                            ? listing.categoryId.name
                            : "Uncategorized"}{" "}
                          · {listing.views} views
                        </p>
                      </div>
                      <Badge
                        variant="outline"
                        className={`rounded-full capitalize ${listingStatusBadgeClass(listing.status)}`}
                      >
                        {listing.status}
                      </Badge>
                      <span className="w-24 text-right font-semibold">
                        {formatTaka(listing.price)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Buyer orders */}
            <div>
              <p className="mb-2 flex items-center gap-1.5 text-sm font-semibold">
                <ShoppingBag className="size-4 text-primary" /> Orders as buyer ({data.orders.length})
              </p>
              {data.orders.length === 0 ? (
                <p className="rounded-xl border border-dashed p-4 text-center text-sm text-muted-foreground">
                  This account has not placed any orders yet.
                </p>
              ) : (
                <div className="divide-y rounded-xl border">
                  {data.orders.slice(0, 6).map((order) => (
                    <div key={order._id} className="flex flex-wrap items-center gap-2 p-3 text-sm">
                      <div className="min-w-0 flex-1">
                        <p className="truncate font-medium">{order.listingTitle}</p>
                        <p className="text-xs text-muted-foreground">
                          #{shortOrderId(order._id)} · {formatDate(order.createdAt)}
                        </p>
                      </div>
                      <OrderStatusBadge status={order.status} />
                      <PaymentStatusBadge status={order.paymentStatus} />
                      <span className="w-24 text-right font-semibold">
                        {formatTaka(order.amount)}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Recent sales orders */}
            {sales && sales.recentOrders.length > 0 && (
              <div>
                <p className="mb-2 flex items-center gap-1.5 text-sm font-semibold">
                  <BadgeCheck className="size-4 text-primary" /> Recent sales ({sales.recentOrders.length})
                </p>
                <div className="divide-y rounded-xl border">
                  {sales.recentOrders.slice(0, 5).map((order) => {
                    const buyer = typeof order.buyerId === "object" ? order.buyerId : null;
                    return (
                      <div key={order._id} className="flex flex-wrap items-center gap-2 p-3 text-sm">
                        <div className="min-w-0 flex-1">
                          <p className="truncate font-medium">{order.listingTitle}</p>
                          <p className="text-xs text-muted-foreground">
                            {buyer?.name ? `Buyer: ${buyer.name} · ` : ""}
                            {formatDate(order.createdAt)}
                          </p>
                        </div>
                        <OrderStatusBadge status={order.status} />
                        <span className="w-24 text-right font-semibold">
                          {formatTaka(order.amount)}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
