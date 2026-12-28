"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  ArrowRight,
  Eye,
  Package,
  PackageCheck,
  Plus,
  Star,
  Store,
  Truck,
  Wallet,
} from "lucide-react";
import RevenueChart from "@/components/dashboard/revenue-chart";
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
  tone = "primary",
}: {
  label: string;
  value: string;
  hint: string;
  icon: React.ComponentType<{ className?: string }>;
  tone?: "primary" | "saffron";
}) {
  return (
    <Card className="rounded-2xl">
      <CardContent className="flex items-center gap-4 p-5">
        <div
          className={`flex size-11 shrink-0 items-center justify-center rounded-xl ${
            tone === "saffron" ? "bg-saffron/25 text-saffron-foreground" : "bg-primary/10 text-primary"
          }`}
        >
          <Icon className="size-5" />
        </div>
        <div className="min-w-0">
          <p className="truncate text-sm text-muted-foreground">{label}</p>
          <p className="text-xl font-extrabold tracking-tight">{value}</p>
          <p className="truncate text-xs text-muted-foreground">{hint}</p>
        </div>
      </CardContent>
    </Card>
  );
}

export default function SellerDashboardPage() {
  const { user } = useAuth();
  const [data, setData] = useState<SellerAnalytics | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    void (async () => {
      try {
        const { data } = await api.get<SellerAnalytics>("/api/analytics/seller");
        if (active) setData(data);
      } catch (err) {
        if (active) setError(getErrorMessage(err));
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const k = data?.kpis;

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">
            Seller overview
          </p>
          <h1 className="mt-1 text-2xl font-extrabold tracking-tight sm:text-3xl">
            {user?.businessName || "Seller Dashboard"}
          </h1>
          <p className="mt-1 text-muted-foreground">
            Track sales, manage listings and ship orders.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button asChild className="rounded-full">
            <Link href="/dashboard/seller/listings/create">
              <Plus className="size-4" /> New listing
            </Link>
          </Button>
          <Button asChild variant="outline" className="rounded-full">
            <Link href="/dashboard/seller/profile">
              <Store className="size-4" /> Business profile
            </Link>
          </Button>
        </div>
      </div>

      {error ? (
        <div className="rounded-xl border border-destructive/40 bg-destructive/10 p-4 text-sm">
          {error}
        </div>
      ) : !data || !k ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-24 animate-pulse rounded-2xl bg-muted" />
          ))}
          <div className="h-80 animate-pulse rounded-2xl bg-muted sm:col-span-2 lg:col-span-4" />
        </div>
      ) : (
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
              tone="saffron"
            />
            <StatCard
              label="Listings"
              value={`${k.active}/${k.totalListings}`}
              hint={`${k.pending} pending · ${k.sold} sold`}
              icon={Package}
            />
            <StatCard
              label="Rating"
              value={k.averageRating > 0 ? `${k.averageRating}★` : "—"}
              hint={`${k.totalReviews} review${k.totalReviews === 1 ? "" : "s"} · ${k.views} views`}
              icon={Star}
              tone="saffron"
            />
          </div>

          <div className="flex flex-wrap gap-3">
            <Button asChild className="rounded-full">
              <Link href="/dashboard/seller/listings">
                My listings <ArrowRight className="size-4" />
              </Link>
            </Button>
            <Button asChild variant="outline" className="rounded-full">
              <Link href="/dashboard/seller/sales">
                Sales orders {k.pendingShipments > 0 && `(${k.pendingShipments})`}
              </Link>
            </Button>
          </div>

          {/* Monthly revenue (Recharts) */}
          <Card className="rounded-2xl">
            <CardHeader>
              <CardTitle className="text-base">Revenue trend (last 6 months)</CardTitle>
            </CardHeader>
            <CardContent>
              {data.monthly.length === 0 ? (
                <p className="py-10 text-center text-sm text-muted-foreground">
                  No paid sales yet — your trend will appear here after your first payment.
                </p>
              ) : (
                <RevenueChart data={data.monthly} />
              )}
            </CardContent>
          </Card>

          {/* Recent sales */}
          <Card className="rounded-2xl">
            <CardHeader className="flex-row items-center justify-between space-y-0">
              <CardTitle className="text-base">Recent orders</CardTitle>
              <Button asChild variant="ghost" size="sm">
                <Link href="/dashboard/seller/sales">
                  View all <ArrowRight className="size-4" />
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
                        className="flex flex-wrap items-center gap-3 rounded-xl border p-3"
                      >
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-semibold">{order.listingTitle}</p>
                          <p className="text-xs text-muted-foreground">
                            {buyer ? `Buyer: ${buyer} · ` : ""}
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
                      </div>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>

          <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
            <span className="flex items-center gap-1">
              <Eye className="size-4 text-primary" /> {k.views} total views
            </span>
            <span className="flex items-center gap-1">
              <PackageCheck className="size-4 text-primary" /> {k.delivered} delivered
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
