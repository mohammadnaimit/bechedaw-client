"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import {
  ArrowRight,
  Clock,
  CreditCard,
  FolderTree,
  ListChecks,
  MessageSquareText,
  ShoppingBag,
  Star,
  Users,
  Wallet,
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import RevenueChart from "@/components/dashboard/revenue-chart";
import { OrderStatusBadge, PaymentStatusBadge } from "@/components/dashboard/status-badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import api, { getErrorMessage } from "@/lib/api";
import type { AdminAnalytics } from "@/lib/admin-types";
import { formatDate, formatTaka } from "@/lib/dashboard-types";

const CHART_COLORS = [
  "var(--chart-1)",
  "var(--chart-2)",
  "var(--chart-3)",
  "var(--chart-4)",
  "var(--chart-5)",
];

const tooltipStyle = {
  borderRadius: 12,
  border: "1px solid var(--border)",
  background: "var(--card)",
  fontSize: 12,
};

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

/** Admin analytics dashboard: KPIs, action queue and Recharts visualisations. */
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
      <div className="rounded-xl border border-destructive/40 bg-destructive/10 p-4 text-sm">
        {error}
      </div>
    );
  }

  if (!data) {
    return (
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="h-24 animate-pulse rounded-2xl bg-muted" />
        ))}
        <div className="h-72 animate-pulse rounded-2xl bg-muted sm:col-span-2 lg:col-span-4" />
      </div>
    );
  }

  const k = data.kpis;
  const listingStats = data.listingStats ?? { total: 0, active: 0, pending: 0, sold: 0, rejected: 0 };
  const applicationStats = data.applicationStats ?? {
    pending: 0,
    approved: 0,
    rejected: 0,
    byMonth: [],
  };
  const listingTrend = data.listingTrend ?? [];

  const listingPie = [
    { name: "Active", value: listingStats.active, color: CHART_COLORS[0] },
    { name: "Pending", value: listingStats.pending, color: CHART_COLORS[1] },
    { name: "Sold", value: listingStats.sold, color: CHART_COLORS[2] },
    { name: "Rejected", value: listingStats.rejected, color: CHART_COLORS[3] },
  ].filter((slice) => slice.value > 0);

  const applicationBars = [
    { status: "Pending", count: applicationStats.pending },
    { status: "Approved", count: applicationStats.approved },
    { status: "Rejected", count: applicationStats.rejected },
  ];

  const statusBreakdown = Object.entries(k.statusBreakdown ?? {}).filter(([, v]) => v > 0);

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
          tone="saffron"
        />
      </div>

      {/* Action queue */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card className={k.pendingListings > 0 ? "rounded-2xl border-saffron/60 bg-saffron/5" : "rounded-2xl"}>
          <CardContent className="flex flex-wrap items-center justify-between gap-3 p-5">
            <div>
              <p className="flex items-center gap-1.5 text-sm text-muted-foreground">
                <ListChecks className="size-4 text-primary" /> Pending listings
              </p>
              <p className="text-2xl font-extrabold">{k.pendingListings}</p>
            </div>
            <Button asChild size="sm" variant="outline" className="rounded-full">
              <Link href="/dashboard/admin/listings">
                Review <ArrowRight className="size-3.5" />
              </Link>
            </Button>
          </CardContent>
        </Card>
        <Card className={k.pendingSellerApplications > 0 ? "rounded-2xl border-saffron/60 bg-saffron/5" : "rounded-2xl"}>
          <CardContent className="flex flex-wrap items-center justify-between gap-3 p-5">
            <div>
              <p className="flex items-center gap-1.5 text-sm text-muted-foreground">
                <Clock className="size-4 text-primary" /> Seller applications
              </p>
              <p className="text-2xl font-extrabold">{k.pendingSellerApplications}</p>
            </div>
            <Button asChild size="sm" variant="outline" className="rounded-full">
              <Link href="/dashboard/admin/sellers">
                Review <ArrowRight className="size-3.5" />
              </Link>
            </Button>
          </CardContent>
        </Card>
        <Card className="rounded-2xl">
          <CardContent className="flex flex-wrap items-center justify-between gap-3 p-5">
            <div>
              <p className="flex items-center gap-1.5 text-sm text-muted-foreground">
                <FolderTree className="size-4 text-primary" /> Listings total
              </p>
              <p className="text-2xl font-extrabold">{listingStats.total}</p>
            </div>
            <Button asChild size="sm" variant="outline" className="rounded-full">
              <Link href="/dashboard/admin/categories">
                Categories <ArrowRight className="size-3.5" />
              </Link>
            </Button>
          </CardContent>
        </Card>
        <Card className="rounded-2xl">
          <CardContent className="flex flex-wrap items-center justify-between gap-3 p-5">
            <div>
              <p className="flex items-center gap-1.5 text-sm text-muted-foreground">
                <CreditCard className="size-4 text-primary" /> Paid orders
              </p>
              <p className="text-2xl font-extrabold">{k.paidOrders}</p>
            </div>
            <Button asChild size="sm" variant="outline" className="rounded-full">
              <Link href="/dashboard/admin/transactions">
                Transactions <ArrowRight className="size-3.5" />
              </Link>
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* Revenue + listing status */}
      <div className="grid gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <Card className="rounded-2xl">
          <CardHeader>
            <CardTitle className="text-base">Revenue trend (last 6 months)</CardTitle>
          </CardHeader>
          <CardContent>
            {data.revenueByMonth.length === 0 ? (
              <p className="py-16 text-center text-sm text-muted-foreground">No paid orders yet.</p>
            ) : (
              <RevenueChart data={data.revenueByMonth} />
            )}
          </CardContent>
        </Card>

        <Card className="rounded-2xl">
          <CardHeader>
            <CardTitle className="text-base">Listings by status</CardTitle>
          </CardHeader>
          <CardContent>
            {listingPie.length === 0 ? (
              <p className="py-16 text-center text-sm text-muted-foreground">No listings yet.</p>
            ) : (
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={listingPie}
                      dataKey="value"
                      nameKey="name"
                      innerRadius={54}
                      outerRadius={84}
                      paddingAngle={3}
                      strokeWidth={2}
                    >
                      {listingPie.map((slice) => (
                        <Cell key={slice.name} fill={slice.color} stroke="var(--card)" />
                      ))}
                    </Pie>
                    <Tooltip contentStyle={tooltipStyle} />
                    <Legend
                      verticalAlign="bottom"
                      iconType="circle"
                      iconSize={9}
                      formatter={(value) => (
                        <span style={{ color: "var(--muted-foreground)", fontSize: 12 }}>
                          {String(value)}
                        </span>
                      )}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Listings trend + applications */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="rounded-2xl">
          <CardHeader>
            <CardTitle className="text-base">New listings per month</CardTitle>
          </CardHeader>
          <CardContent>
            {listingTrend.length === 0 ? (
              <p className="py-16 text-center text-sm text-muted-foreground">
                No listings created in the last 6 months.
              </p>
            ) : (
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={listingTrend} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border)" />
                    <XAxis
                      dataKey="month"
                      tickLine={false}
                      axisLine={false}
                      interval="preserveStartEnd"
                      tick={{ fontSize: 12, fill: "var(--muted-foreground)" }}
                    />
                    <YAxis
                      allowDecimals={false}
                      width={44}
                      tickLine={false}
                      axisLine={false}
                      tick={{ fontSize: 12, fill: "var(--muted-foreground)" }}
                    />
                    <Tooltip contentStyle={tooltipStyle} cursor={{ fill: "var(--muted)", opacity: 0.5 }} />
                    <Legend
                      iconType="circle"
                      iconSize={9}
                      formatter={(value) => (
                        <span style={{ color: "var(--muted-foreground)", fontSize: 12 }}>
                          {String(value)}
                        </span>
                      )}
                    />
                    <Bar dataKey="listings" name="Listings" fill="var(--chart-1)" radius={[6, 6, 0, 0]} maxBarSize={28} />
                    <Bar dataKey="pending" name="Still pending" fill="var(--chart-2)" radius={[6, 6, 0, 0]} maxBarSize={28} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="rounded-2xl">
          <CardHeader>
            <CardTitle className="text-base">Seller application outcomes</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={applicationBars}
                  layout="vertical"
                  margin={{ top: 8, right: 16, left: 8, bottom: 0 }}
                >
                  <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="var(--border)" />
                  <XAxis
                    type="number"
                    allowDecimals={false}
                    tickLine={false}
                    axisLine={false}
                    tick={{ fontSize: 12, fill: "var(--muted-foreground)" }}
                  />
                  <YAxis
                    type="category"
                    dataKey="status"
                    width={56}
                    tickLine={false}
                    axisLine={false}
                    tick={{ fontSize: 12, fill: "var(--muted-foreground)" }}
                  />
                  <Tooltip contentStyle={tooltipStyle} cursor={{ fill: "var(--muted)", opacity: 0.5 }} />
                  <Bar dataKey="count" name="Applications" radius={[0, 6, 6, 0]} maxBarSize={30}>
                    {applicationBars.map((entry, index) => (
                      <Cell
                        key={entry.status}
                        fill={
                          index === 0 ? CHART_COLORS[1] : index === 1 ? CHART_COLORS[0] : CHART_COLORS[3]
                        }
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Order status breakdown chips */}
      {statusBreakdown.length > 0 && (
        <Card className="rounded-2xl">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center justify-between text-base">
              Order status breakdown
              <Button asChild variant="ghost" size="sm">
                <Link href="/dashboard/admin/orders">
                  All orders <ArrowRight className="size-4" />
                </Link>
              </Button>
            </CardTitle>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-3">
            {statusBreakdown.map(([status, count]) => (
              <div
                key={status}
                className="flex items-center gap-2 rounded-full border bg-background px-3 py-1.5"
              >
                <OrderStatusBadge status={status} />
                <span className="text-sm font-bold">{count}</span>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Top categories */}
        <Card className="rounded-2xl">
          <CardHeader>
            <CardTitle className="text-base">Top categories</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {data.topCategories.length === 0 ? (
              <p className="text-sm text-muted-foreground">No listings yet.</p>
            ) : (
              data.topCategories.map((c) => (
                <div key={c.categoryId ?? c.name} className="flex items-center gap-3">
                  <span className="w-24 min-w-0 shrink-0 truncate text-sm font-medium sm:w-36">
                    {c.name}
                  </span>
                  <div className="h-2 min-w-8 flex-1 overflow-hidden rounded-full bg-muted">
                    <div
                      className="h-full rounded-full bg-primary"
                      style={{
                        width: `${Math.max(4, (c.listings / Math.max(...data.topCategories.map((x) => x.listings), 1)) * 100)}%`,
                      }}
                    />
                  </div>
                  <span className="w-20 shrink-0 text-right text-xs text-muted-foreground sm:w-24">
                    {c.listings} listing{c.listings === 1 ? "" : "s"}
                  </span>
                </div>
              ))
            )}
          </CardContent>
        </Card>

        {/* Top sellers */}
        <Card className="rounded-2xl">
          <CardHeader>
            <CardTitle className="text-base">Top sellers</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {data.topSellers.length === 0 ? (
              <p className="text-sm text-muted-foreground">No paid sales yet.</p>
            ) : (
              data.topSellers.map((s, index) => (
                <div key={s.sellerId} className="flex items-center gap-3">
                  <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-bold text-primary">
                    {index + 1}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold">{s.businessName || s.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {s.sales} sale{s.sales === 1 ? "" : "s"}
                    </p>
                  </div>
                  <span className="text-sm font-bold">{formatTaka(s.revenue)}</span>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>

      {/* Recent orders */}
      <Card className="rounded-2xl">
        <CardHeader className="flex-row items-center justify-between space-y-0">
          <CardTitle className="text-base">Recent orders</CardTitle>
          <div className="flex items-center gap-1">
            <Button asChild variant="ghost" size="sm">
              <Link href="/dashboard/admin/reviews">
                <MessageSquareText className="size-4" /> Reviews
              </Link>
            </Button>
            <Button asChild variant="ghost" size="sm">
              <Link href="/dashboard/admin/orders">
                View all <ArrowRight className="size-4" />
              </Link>
            </Button>
          </div>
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
                    className="flex flex-wrap items-center gap-3 rounded-xl border p-3"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold">{order.listingTitle}</p>
                      <p className="text-xs text-muted-foreground">
                        {buyer && seller ? `${buyer} → ${seller} · ` : ""}
                        {formatDate(order.createdAt)}
                      </p>
                    </div>
                    <OrderStatusBadge status={order.status} />
                    <PaymentStatusBadge status={order.paymentStatus} />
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
    </div>
  );
}
