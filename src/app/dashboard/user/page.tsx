"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import {
  ArrowRight,
  PackageCheck,
  Receipt,
  Star,
  Store,
  Wallet,
} from "lucide-react";
import RequireAuth from "@/components/auth/require-auth";
import { OrderStatusBadge, PaymentStatusBadge } from "@/components/dashboard/status-badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import api, { getErrorMessage } from "@/lib/api";
import { formatDate, formatTaka, type UserAnalytics } from "@/lib/dashboard-types";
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
          <div key={i} className="h-24 animate-pulse rounded-xl bg-muted" />
        ))}
        <div className="h-72 animate-pulse rounded-xl bg-muted sm:col-span-2 lg:col-span-4" />
      </div>
    );
  }

  const k = data.kpis;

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
          label="Orders"
          value={String(k.totalOrders)}
          hint={`${k.pendingOrders} awaiting payment`}
          icon={Receipt}
        />
        <StatCard
          label="Delivered"
          value={String(k.delivered)}
          hint="Orders completed"
          icon={PackageCheck}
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
        <Button asChild>
          <Link href="/dashboard/user/orders">
            My orders <ArrowRight className="ml-1 size-4" />
          </Link>
        </Button>
        <Button asChild variant="outline">
          <Link href="/dashboard/user/profile">Edit profile</Link>
        </Button>
        <Button asChild variant="outline">
          <Link href="/dashboard/user/become-seller">
            <Store className="mr-1 size-4" /> Become a seller
          </Link>
        </Button>
        <Button asChild variant="ghost">
          <Link href="/listings">Browse marketplace</Link>
        </Button>
      </div>

      {/* Recent orders */}
      <Card>
        <CardHeader className="flex-row items-center justify-between space-y-0">
          <CardTitle>Recent orders</CardTitle>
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
              {data.recentOrders.map((order) => (
                <div
                  key={order._id}
                  className="flex flex-wrap items-center gap-3 rounded-lg border p-3"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={order.listingImage || "/next.svg"}
                    alt=""
                    className="size-12 shrink-0 rounded-md object-cover"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">{order.listingTitle}</p>
                    <p className="text-xs text-muted-foreground">{formatDate(order.createdAt)}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <OrderStatusBadge status={order.status} />
                    <PaymentStatusBadge status={order.paymentStatus} />
                  </div>
                  <p className="w-24 text-right text-sm font-semibold">
                    {formatTaka(order.amount)}
                  </p>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <p className="text-sm text-muted-foreground">
        Signed in as <span className="font-medium text-foreground">{user?.name}</span> (
        {user?.email})
      </p>
    </div>
  );
}

export default function UserDashboardPage() {
  return (
    <RequireAuth>
      <div className="mx-auto max-w-6xl px-4 py-8">
        <div className="mb-6">
          <h1 className="text-2xl font-bold tracking-tight">My Dashboard</h1>
          <p className="mt-1 text-muted-foreground">
            Your spending, orders and account at a glance.
          </p>
        </div>
        <UserDashboardBody />
      </div>
    </RequireAuth>
  );
}
