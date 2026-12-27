"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import {
  ArrowRight,
  Clock,
  FolderTree,
  ListChecks,
  ShoppingBag,
  Star,
  Users,
  Wallet,
} from "lucide-react";
import { OrderStatusBadge, PaymentStatusBadge } from "@/components/dashboard/status-badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import api, { getErrorMessage } from "@/lib/api";
import type { AdminAnalytics } from "@/lib/admin-types";
import { formatDate, formatTaka } from "@/lib/dashboard-types";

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
    <Card>
      <CardContent className="flex items-center gap-4 p-5">
        <div className="flex size-11 shrink-0 items-center justify-center rounded-lg bg-primary/10">
          <Icon className="size-5 text-primary" />
        </div>
        <div className="min-w-0">
          <p className="truncate text-sm text-muted-foreground">{label}</p>
          <p className="text-xl font-semibold tracking-tight">{value}</p>
          <p className="truncate text-xs text-muted-foreground">{hint}</p>
        </div>
      </CardContent>
    </Card>
  );
}

export default function AdminOverviewPage() {
  const [data, setData] = useState<AdminAnalytics | null>(null);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    try {
      const { data } = await api.get<AdminAnalytics>("/api/analytics/admin");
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
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="h-24 animate-pulse rounded-xl bg-muted" />
        ))}
      </div>
    );
  }

  const k = data.kpis;

  return (
    <div className="space-y-6">
      {/* KPI cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Platform revenue"
          value={formatTaka(k.revenue)}
          hint={`${k.paidOrders} paid of ${k.totalOrders} orders`}
          icon={Wallet}
        />
        <StatCard
          label="Total orders"
          value={String(k.totalOrders)}
          hint={`Avg order ${formatTaka(k.avgOrderValue)}`}
          icon={ShoppingBag}
        />
        <StatCard
          label="Users"
          value={String(k.totalUsers)}
          hint={`${k.totalSellers} sellers on the platform`}
          icon={Users}
        />
        <StatCard
          label="Reviews"
          value={k.averageRating > 0 ? `${k.averageRating}★` : "—"}
          hint={`${k.totalReviews} review${k.totalReviews === 1 ? "" : "s"}`}
          icon={Star}
        />
      </div>

      {/* Action needed */}
      <div className="grid gap-4 sm:grid-cols-3">
        <Card className={k.pendingListings > 0 ? "border-amber-500/40" : ""}>
          <CardContent className="flex items-center justify-between p-5">
            <div>
              <p className="flex items-center gap-1.5 text-sm text-muted-foreground">
                <ListChecks className="size-4" /> Pending listings
              </p>
              <p className="text-2xl font-semibold">{k.pendingListings}</p>
            </div>
            <Button asChild size="sm" variant="outline">
              <Link href="/dashboard/admin/listings">
                Review <ArrowRight className="ml-1 size-3.5" />
              </Link>
            </Button>
          </CardContent>
        </Card>
        <Card className={k.pendingSellerApplications > 0 ? "border-amber-500/40" : ""}>
          <CardContent className="flex items-center justify-between p-5">
            <div>
              <p className="flex items-center gap-1.5 text-sm text-muted-foreground">
                <Clock className="size-4" /> Seller applications
              </p>
              <p className="text-2xl font-semibold">{k.pendingSellerApplications}</p>
            </div>
            <Button asChild size="sm" variant="outline">
              <Link href="/dashboard/admin/applications">
                Review <ArrowRight className="ml-1 size-3.5" />
              </Link>
            </Button>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-center justify-between p-5">
            <div>
              <p className="flex items-center gap-1.5 text-sm text-muted-foreground">
                <FolderTree className="size-4" /> Listings total
              </p>
              <p className="text-2xl font-semibold">{k.totalListings}</p>
            </div>
            <Button asChild size="sm" variant="outline">
              <Link href="/dashboard/admin/categories">
                Categories <ArrowRight className="ml-1 size-3.5" />
              </Link>
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* Revenue trend */}
      <Card>
        <CardHeader>
          <CardTitle>Revenue trend (last 6 months)</CardTitle>
        </CardHeader>
        <CardContent>
          {data.revenueByMonth.length === 0 ? (
            <p className="py-6 text-center text-sm text-muted-foreground">No paid orders yet.</p>
          ) : (
            <div className="flex h-44 items-end gap-3">
              {data.revenueByMonth.map((m) => {
                const max = Math.max(...data.revenueByMonth.map((x) => x.revenue), 1);
                return (
                  <div key={m.month} className="flex flex-1 flex-col items-center gap-2">
                    <span className="text-xs font-medium">{formatTaka(m.revenue)}</span>
                    <div
                      className="w-full rounded-t-md bg-primary/70"
                      style={{ height: `${Math.max(6, (m.revenue / max) * 100)}%` }}
                    />
                    <span className="text-xs text-muted-foreground">
                      {m.month} · {m.orders} order{m.orders === 1 ? "" : "s"}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Top categories */}
        <Card>
          <CardHeader>
            <CardTitle>Top categories</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {data.topCategories.length === 0 ? (
              <p className="text-sm text-muted-foreground">No listings yet.</p>
            ) : (
              data.topCategories.map((c) => (
                <div key={c.categoryId ?? c.name} className="flex items-center gap-3">
                  <span className="w-36 shrink-0 truncate text-sm font-medium">{c.name}</span>
                  <div className="h-2 flex-1 overflow-hidden rounded-full bg-muted">
                    <div
                      className="h-full rounded-full bg-primary"
                      style={{
                        width: `${Math.max(4, (c.listings / Math.max(...data.topCategories.map((x) => x.listings), 1)) * 100)}%`,
                      }}
                    />
                  </div>
                  <span className="w-24 text-right text-xs text-muted-foreground">
                    {c.listings} listings
                  </span>
                </div>
              ))
            )}
          </CardContent>
        </Card>

        {/* Top sellers */}
        <Card>
          <CardHeader>
            <CardTitle>Top sellers</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {data.topSellers.length === 0 ? (
              <p className="text-sm text-muted-foreground">No paid sales yet.</p>
            ) : (
              data.topSellers.map((s, index) => (
                <div key={s.sellerId} className="flex items-center gap-3">
                  <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-muted text-xs font-semibold">
                    {index + 1}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">{s.businessName || s.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {s.sales} sale{s.sales === 1 ? "" : "s"}
                    </p>
                  </div>
                  <span className="text-sm font-semibold">{formatTaka(s.revenue)}</span>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>

      {/* Recent orders */}
      <Card>
        <CardHeader className="flex-row items-center justify-between space-y-0">
          <CardTitle>Recent orders</CardTitle>
          <Button asChild variant="ghost" size="sm">
            <Link href="/dashboard/admin/orders">
              View all <ArrowRight className="ml-1 size-4" />
            </Link>
          </Button>
        </CardHeader>
        <CardContent>
          {data.recentOrders.length === 0 ? (
            <p className="py-6 text-center text-sm text-muted-foreground">No orders yet.</p>
          ) : (
            <div className="space-y-3">
              {data.recentOrders.map((order) => {
                const buyer = typeof order.buyerId === "object" ? order.buyerId?.name : "";
                const seller = typeof order.sellerId === "object" ? order.sellerId?.name : "";
                return (
                  <div
                    key={order._id}
                    className="flex flex-wrap items-center gap-3 rounded-lg border p-3"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium">{order.listingTitle}</p>
                      <p className="text-xs text-muted-foreground">
                        {buyer && seller ? `${buyer} → ${seller} · ` : ""}
                        {formatDate(order.createdAt)}
                      </p>
                    </div>
                    <OrderStatusBadge status={order.status} />
                    <PaymentStatusBadge status={order.paymentStatus} />
                    <p className="w-24 text-right text-sm font-semibold">
                      {formatTaka(order.amount)}
                    </p>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
