"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import {
  ArrowRight,
  Heart,
  PackageCheck,
  Receipt,
  Star,
  Store,
  Wallet,
} from "lucide-react";
import { OrderStatusBadge, PaymentStatusBadge } from "@/components/dashboard/status-badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import api, { getErrorMessage } from "@/lib/api";
import {
  formatDate,
  formatTaka,
  type UserAnalytics,
} from "@/lib/dashboard-types";
import { useAuth } from "@/providers/auth-provider";

function StatCard({
  label,
  value,
  hint,
  icon: Icon,
}: {
  label: string;
  value: string;
  hint: string;
  icon: React.ComponentType<{ className?: string }>;
}) {
  return (
    <Card className="rounded-2xl">
      <CardContent className="flex items-center gap-4 p-5">
        <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
          <Icon className="size-5" />
        </div>
        <div className="min-w-0">
          <p className="truncate text-sm text-muted-foreground">{label}</p>
          <p className="text-xl font-bold tracking-tight">{value}</p>
          <p className="truncate text-xs text-muted-foreground">{hint}</p>
        </div>
      </CardContent>
    </Card>
  );
}

function UserDashboardBody() {
  const { user } = useAuth();
  const [data, setData] = useState<UserAnalytics | null>(null);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    try {
      const { data } = await api.get<UserAnalytics>("/api/analytics/user");
      setData(data);
    } catch (err) {
      setError(getErrorMessage(err));
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  if (error) {
    return (
      <div className="rounded-lg border border-destructive/40 bg-destructive/10 p-4 text-sm">
        {error}
      </div>
    );
  }

  if (!data) {
    return (
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="h-24 animate-pulse rounded-2xl bg-muted" />
        ))}
        <div className="h-72 animate-pulse rounded-2xl bg-muted sm:col-span-2 lg:col-span-4" />
      </div>
    );
  }

  const k = data.kpis;
  const recentReviews = data.recentReviews ?? [];

  return (
    <div className="space-y-6">
      {/* KPI cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Total spent"
          value={formatTaka(k.totalSpent)}
          hint={`${k.paidOrders} paid order${k.paidOrders === 1 ? "" : "s"}`}
          icon={Wallet}
        />
        <StatCard
          label="Total orders"
          value={String(k.totalOrders)}
          hint={`${k.delivered} delivered · ${k.pendingOrders} awaiting payment`}
          icon={Receipt}
        />
        <StatCard
          label="Wishlist"
          value={String(k.wishlistCount ?? 0)}
          hint="Items saved for later"
          icon={Heart}
        />
        <StatCard
          label="Reviews written"
          value={String(k.reviewsWritten)}
          hint={k.averageRating > 0 ? `You rated ${k.averageRating}★ on average` : "No ratings yet"}
          icon={Star}
        />
      </div>

      {/* Quick actions */}
      <div className="flex flex-wrap gap-3">
        <Button asChild className="rounded-full">
          <Link href="/dashboard/user/orders">
            My orders <ArrowRight className="ml-1 size-4" />
          </Link>
        </Button>
        <Button asChild variant="outline" className="rounded-full">
          <Link href="/dashboard/user/wishlist">
            <Heart className="mr-1 size-4" /> Wishlist
          </Link>
        </Button>
        <Button asChild variant="outline" className="rounded-full">
          <Link href="/dashboard/user/reviews">
            <Star className="mr-1 size-4" /> My reviews
          </Link>
        </Button>
        {user?.role === "user" && (
          <Button asChild variant="outline" className="rounded-full">
            <Link href="/dashboard/user/become-seller">
              <Store className="mr-1 size-4" /> Become a seller
            </Link>
          </Button>
        )}
        <Button asChild variant="ghost" className="rounded-full">
          <Link href="/listings">Browse marketplace</Link>
        </Button>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Recent orders */}
        <Card className="rounded-2xl">
          <CardHeader className="flex-row items-center justify-between space-y-0">
            <CardTitle className="text-base">Recent orders</CardTitle>
            <Button asChild variant="ghost" size="sm">
              <Link href="/dashboard/user/orders">
                View all <ArrowRight className="ml-1 size-4" />
              </Link>
            </Button>
          </CardHeader>
          <CardContent>
            {data.recentOrders.length === 0 ? (
              <p className="py-8 text-center text-sm text-muted-foreground">
                No orders yet —{" "}
                <Link href="/listings" className="text-primary underline-offset-4 hover:underline">
                  find something you like
                </Link>
                .
              </p>
            ) : (
              <div className="space-y-3">
                {data.recentOrders.slice(0, 6).map((order) => (
                  <Link
                    key={order._id}
                    href={`/dashboard/user/orders/${order._id}`}
                    className="flex flex-wrap items-center gap-3 rounded-xl border p-3 transition hover:border-primary/30 hover:bg-secondary/40"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={order.listingImage || "/next.svg"}
                      alt=""
                      className="size-12 shrink-0 rounded-lg object-cover"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold">{order.listingTitle}</p>
                      <p className="text-xs text-muted-foreground">
                        {formatDate(order.createdAt)}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <OrderStatusBadge status={order.status} />
                      <PaymentStatusBadge status={order.paymentStatus} />
                    </div>
                    <p className="w-24 shrink-0 text-right text-sm font-bold">
                      {formatTaka(order.amount)}
                    </p>
                  </Link>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Recent reviews */}
        <Card className="rounded-2xl">
          <CardHeader className="flex-row items-center justify-between space-y-0">
            <CardTitle className="text-base">Recent reviews</CardTitle>
            <Button asChild variant="ghost" size="sm">
              <Link href="/dashboard/user/reviews">
                View all <ArrowRight className="ml-1 size-4" />
              </Link>
            </Button>
          </CardHeader>
          <CardContent>
            {recentReviews.length === 0 ? (
              <div className="flex flex-col items-center py-8 text-center">
                <span className="flex size-12 items-center justify-center rounded-2xl bg-saffron/20 text-saffron-foreground">
                  <PackageCheck className="size-5" />
                </span>
                <p className="mt-3 text-sm text-muted-foreground">
                  Your reviews will appear here after you rate a delivered order.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {recentReviews.map((review) => {
                  const listing =
                    typeof review.listingId === "object" ? review.listingId : null;
                  const seller =
                    typeof review.sellerId === "object" ? review.sellerId : null;
                  return (
                    <div key={review._id} className="rounded-xl border p-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <p className="truncate text-sm font-semibold">
                          {listing ? listing.title : "Reviewed purchase"}
                        </p>
                        <span className="flex items-center gap-0.5" aria-label={`${review.rating} out of 5 stars`}>
                          {Array.from({ length: 5 }).map((_, i) => (
                            <Star
                              key={i}
                              className={
                                i < review.rating
                                  ? "size-3.5 fill-saffron text-saffron"
                                  : "size-3.5 text-muted"
                              }
                            />
                          ))}
                        </span>
                      </div>
                      <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">
                        {review.comment || "No written comment."}
                      </p>
                      <p className="mt-1 text-[11px] text-muted-foreground">
                        {seller ? `${seller.businessName || seller.name} · ` : ""}
                        {formatDate(review.createdAt)}
                      </p>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <p className="text-sm text-muted-foreground">
        Signed in as <span className="font-medium text-foreground">{user?.name}</span> (
        {user?.email})
      </p>
    </div>
  );
}

export default function UserDashboardPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <div className="mb-6">
        <h1 className="text-2xl font-extrabold tracking-tight">My Dashboard</h1>
        <p className="mt-1 text-muted-foreground">
          Your spending, orders, wishlist and reviews at a glance.
        </p>
      </div>
      <UserDashboardBody />
    </div>
  );
}
