"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import {
  ArrowRight,
  CreditCard,
  Download,
  PackageCheck,
  Star,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";
import ReviewDialog from "@/components/dashboard/review-dialog";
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

const FILTERS = ["all", "pending", "confirmed", "shipped", "delivered", "cancelled", "refunded"];

export default function MyOrdersPage() {
  const [orders, setOrders] = useState<DashboardOrder[]>([]);
  const [filter, setFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState("");
  const [reviewFor, setReviewFor] = useState<DashboardOrder | null>(null);

  const load = useCallback(async () => {
    try {
      const query = filter === "all" ? "" : `?status=${filter}`;
      const { data } = await api.get<{ orders: DashboardOrder[] }>(`/api/orders/mine${query}`);
      setOrders(data.orders);
    } catch (err) {
      toast.error("Could not load orders", { description: getErrorMessage(err) });
    } finally {
      setLoading(false);
    }
  }, [filter]);

  useEffect(() => {
    void load();
  }, [load]);

  async function changeStatus(order: DashboardOrder, status: string) {
    setBusyId(order._id);
    try {
      await api.patch(`/api/orders/${order._id}/status`, { status });
      toast.success(`Order marked ${status}`);
      await load();
    } catch (err) {
      toast.error("Could not update order", { description: getErrorMessage(err) });
    } finally {
      setBusyId("");
    }
  }

  async function payNow(order: DashboardOrder) {
    setBusyId(order._id);
    try {
      const { data } = await api.post<{ url: string }>("/api/payments/checkout", {
        orderId: order._id,
      });
      window.location.assign(data.url); // Stripe hosted checkout
    } catch (err) {
      toast.error("Could not start checkout", { description: getErrorMessage(err) });
      setBusyId("");
    }
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <div className="mb-6">
        <h1 className="text-2xl font-extrabold tracking-tight">My Orders</h1>
        <p className="mt-1 text-muted-foreground">
          Track deliveries, pay for orders, open details and review your purchases.
        </p>
      </div>

      {/* Status filter */}
      <div className="no-scrollbar mb-4 flex gap-2 overflow-x-auto pb-1">
        {FILTERS.map((f) => (
          <Button
            key={f}
            size="sm"
            variant={filter === f ? "default" : "outline"}
            className="shrink-0 rounded-full capitalize"
            onClick={() => setFilter(f)}
          >
            {f}
          </Button>
        ))}
      </div>

      {loading ? (
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-28 animate-pulse rounded-2xl bg-muted" />
          ))}
        </div>
      ) : orders.length === 0 ? (
        <Card className="rounded-2xl">
          <CardContent className="flex flex-col items-center py-14 text-center">
            <p className="text-sm text-muted-foreground">
              No {filter === "all" ? "" : filter} orders found.
            </p>
            <Button asChild className="mt-4 rounded-full">
              <Link href="/listings">Browse listings</Link>
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {orders.map((order) => (
            <Card key={order._id} className="rounded-2xl transition hover:border-primary/30 hover:shadow-md">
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
                    #{shortOrderId(order._id)} · {formatDate(order.createdAt)} ·{" "}
                    <span className="line-clamp-1">{order.shippingAddress}</span>
                  </p>
                  <div className="mt-1.5 flex gap-2">
                    <OrderStatusBadge status={order.status} />
                    <PaymentStatusBadge status={order.paymentStatus} />
                  </div>
                </div>

                <div className="flex flex-col items-end gap-2">
                  <p className="font-bold">{formatTaka(order.amount)}</p>
                  <div className="flex flex-wrap justify-end gap-2">
                    {order.status === "pending" && order.paymentStatus === "unpaid" && (
                      <>
                        <Button
                          size="sm"
                          className="rounded-full"
                          onClick={() => void payNow(order)}
                          disabled={busyId === order._id}
                        >
                          <CreditCard className="mr-1 size-4" />
                          {busyId === order._id ? "Redirecting…" : "Pay now"}
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          className="rounded-full"
                          onClick={() => void changeStatus(order, "cancelled")}
                          disabled={busyId === order._id}
                        >
                          <XCircle className="mr-1 size-4" /> Cancel
                        </Button>
                      </>
                    )}
                    {order.status === "shipped" && (
                      <Button
                        size="sm"
                        className="rounded-full"
                        onClick={() => void changeStatus(order, "delivered")}
                        disabled={busyId === order._id}
                      >
                        <PackageCheck className="mr-1 size-4" /> Confirm delivery
                      </Button>
                    )}
                    {order.status === "delivered" && order.paymentStatus === "paid" && (
                      <Button
                        size="sm"
                        variant="outline"
                        className="rounded-full"
                        onClick={() => setReviewFor(order)}
                      >
                        <Star className="mr-1 size-4" /> Review
                      </Button>
                    )}
                    {order.paymentStatus === "paid" && (
                      <Button asChild size="sm" variant="ghost" className="rounded-full">
                        <Link href={`/dashboard/user/orders/${order._id}/receipt`}>
                          <Download className="mr-1 size-4" /> Receipt
                        </Link>
                      </Button>
                    )}
                    <Button asChild size="sm" variant="secondary" className="rounded-full">
                      <Link href={`/dashboard/user/orders/${order._id}`}>
                        Details <ArrowRight className="ml-1 size-4" />
                      </Link>
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <ReviewDialog
        order={reviewFor}
        onClose={() => setReviewFor(null)}
        onSubmitted={load}
      />
    </div>
  );
}
