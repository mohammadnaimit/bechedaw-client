"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import {
  ArrowRight,
  Eye,
  Package,
  PackageCheck,
  Star,
  Truck,
  Wallet,
} from "lucide-react";
import RequireAuth from "@/components/auth/require-auth";
import { OrderStatusBadge, PaymentStatusBadge } from "@/components/dashboard/status-badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import api, { getErrorMessage } from "@/lib/api";
import { formatDate, formatTaka } from "@/lib/dashboard-types";
import type { SellerAnalytics } from "@/lib/seller-types";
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

function SellerDashboardBody() {
  const { user } = useAuth();
  const [data, setData] = useState<SellerAnalytics | null>(null);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    try {
      const { data } = await api.get<SellerAnalytics>("/api/analytics/seller");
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
          <div key={i} className="h-24 animate-pulse rounded-xl bg-muted" />
        ))}
        <div className="h-72 animate-pulse rounded-xl bg-muted sm:col-span-2 lg:col-span-4" />
      </div>
    );
  }

  const k = data.kpis;

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Revenue"
          value={formatTaka(k.revenue)}
          hint={`${k.paidSales} paid sale${k.paidSales === 1 ? "" : "s"}`}
          icon={Wallet}
        />
        <StatCard
          label="Shipments due"
          value={String(k.pendingShipments)}
          hint="Confirmed, not yet shipped"
          icon={Truck}
        />
        <StatCard
          label="Listings"
          value={`${k.active}/${k.totalListings}`}
          hint={`${k.pending} awaiting approval · ${k.sold} sold`}
          icon={Package}
        />
        <StatCard
          label="Rating"
          value={k.averageRating > 0 ? `${k.averageRating}★` : "—"}
          hint={`${k.totalReviews} review${k.totalReviews === 1 ? "" : "s"} · ${k.views} views`}
          icon={Star}
        />
      </div>

      <div className="flex flex-wrap gap-3">
        <Button asChild>
          <Link href="/dashboard/seller/listings">
            My listings <ArrowRight className="ml-1 size-4" />
          </Link>
        </Button>
        <Button asChild variant="outline">
          <Link href="/dashboard/seller/sales">
            Sales orders {k.pendingShipments > 0 && `(${k.pendingShipments})`}
          </Link>
        </Button>
        <Button asChild variant="ghost">
          <Link href="/dashboard/user/profile">Business profile</Link>
        </Button>
      </div>

      {/* Monthly revenue */}
      <Card>
        <CardHeader>
          <CardTitle>Revenue trend (last 6 months)</CardTitle>
        </CardHeader>
        <CardContent>
          {data.monthly.length === 0 ? (
            <p className="py-6 text-center text-sm text-muted-foreground">
              No paid sales yet — your trend will appear here after your first payment.
            </p>
          ) : (
            <div className="flex h-40 items-end gap-3">
              {data.monthly.map((m) => {
                const max = Math.max(...data.monthly.map((x) => x.revenue), 1);
                return (
                  <div key={m.month} className="flex flex-1 flex-col items-center gap-2">
                    <span className="text-xs font-medium">{formatTaka(m.revenue)}</span>
                    <div
                      className="w-full rounded-t-md bg-primary/70"
                      style={{ height: `${Math.max(6, (m.revenue / max) * 100)}%` }}
                    />
                    <span className="text-xs text-muted-foreground">{m.month}</span>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Recent sales */}
      <Card>
        <CardHeader className="flex-row items-center justify-between space-y-0">
          <CardTitle>Recent orders</CardTitle>
          <Button asChild variant="ghost" size="sm">
            <Link href="/dashboard/seller/sales">
              View all <ArrowRight className="ml-1 size-4" />
            </Link>
          </Button>
        </CardHeader>
        <CardContent>
          {data.recentOrders.length === 0 ? (
            <p className="py-8 text-center text-sm text-muted-foreground">
              No orders yet. Create listings to start selling.
            </p>
          ) : (
            <div className="space-y-3">
              {data.recentOrders.map((order) => {
                const buyer = typeof order.buyerId === "object" ? order.buyerId?.name : "";
                return (
                  <div
                    key={order._id}
                    className="flex flex-wrap items-center gap-3 rounded-lg border p-3"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium">{order.listingTitle}</p>
                      <p className="text-xs text-muted-foreground">
                        {buyer ? `Buyer: ${buyer} · ` : ""}
                        {formatDate(order.createdAt)}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <OrderStatusBadge status={order.status} />
                      <PaymentStatusBadge status={order.paymentStatus} />
                    </div>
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

      <div className="flex items-center gap-4 text-sm text-muted-foreground">
        <span className="flex items-center gap-1">
          <Eye className="size-4" /> {k.views} total views
        </span>
        <span className="flex items-center gap-1">
          <PackageCheck className="size-4" /> {k.delivered} delivered
        </span>
        <span>
          Signed in as <span className="text-foreground">{user?.businessName || user?.name}</span>
        </span>
      </div>
    </div>
  );
}

export default function SellerDashboardPage() {
  return (
    <RequireAuth roles={["seller"]}>
      <div className="mx-auto max-w-6xl px-4 py-8">
        <div className="mb-6">
          <h1 className="text-2xl font-bold tracking-tight">Seller Dashboard</h1>
          <p className="mt-1 text-muted-foreground">
            Track sales, manage listings and ship orders.
          </p>
        </div>
        <SellerDashboardBody />
      </div>
    </RequireAuth>
  );
}
