"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight, ShoppingBag } from "lucide-react";
import { toast } from "sonner";
import { OrderStatusBadge, PaymentStatusBadge } from "@/components/dashboard/status-badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import api, { getErrorMessage } from "@/lib/api";
import {
  formatDate,
  formatTaka,
  shortOrderId,
  type DashboardOrder,
} from "@/lib/dashboard-types";

/**
 * Seller-side view of the orders this account placed as a buyer. Read-only —
 * paying, cancelling and reviewing happen on /dashboard/user/orders.
 */
export default function SellerPurchasesPage() {
  const [orders, setOrders] = useState<DashboardOrder[] | null>(null);

  useEffect(() => {
    let active = true;
    void (async () => {
      try {
        const { data } = await api.get<{ orders: DashboardOrder[] }>("/api/orders/mine");
        if (active) setOrders(data.orders);
      } catch (err) {
        toast.error("Could not load purchases", { description: getErrorMessage(err) });
        if (active) setOrders([]);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight">My Purchases</h1>
          <p className="mt-1 text-muted-foreground">
            Items you bought from other sellers with this account.
          </p>
        </div>
        <Button asChild variant="outline" className="rounded-full">
          <Link href="/dashboard/user/orders">
            Manage in buyer dashboard <ArrowRight className="size-4" />
          </Link>
        </Button>
      </div>

      {orders === null ? (
        <div className="space-y-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="h-24 animate-pulse rounded-2xl bg-muted" />
          ))}
        </div>
      ) : orders.length === 0 ? (
        <Card className="rounded-2xl border-dashed">
          <CardContent className="flex flex-col items-center py-14 text-center">
            <span className="flex size-14 items-center justify-center rounded-2xl bg-primary/10 text-primary">
              <ShoppingBag className="size-6" />
            </span>
            <p className="mt-4 font-semibold">No purchases yet</p>
            <p className="mt-1 max-w-sm text-sm text-muted-foreground">
              When you buy something from another seller on Bechedaw, it shows up here.
            </p>
            <Button asChild className="mt-5 rounded-full">
              <Link href="/listings">Browse listings</Link>
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {orders.map((order) => (
            <Card key={order._id} className="rounded-2xl">
              <CardContent className="flex flex-wrap items-center gap-4 p-4">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={order.listingImage || "/next.svg"}
                  alt=""
                  className="size-16 shrink-0 rounded-xl object-cover"
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-semibold">{order.listingTitle}</p>
                  <p className="text-sm text-muted-foreground">
                    #{shortOrderId(order._id)} · {formatDate(order.createdAt)}
                  </p>
                  <div className="mt-1.5 flex gap-2">
                    <OrderStatusBadge status={order.status} />
                    <PaymentStatusBadge status={order.paymentStatus} />
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <p className="font-extrabold">{formatTaka(order.amount)}</p>
                  <Button asChild size="sm" variant="outline" className="rounded-full">
                    <Link href={`/dashboard/user/orders/${order._id}`}>
                      Details <ArrowRight className="size-3.5" />
                    </Link>
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
