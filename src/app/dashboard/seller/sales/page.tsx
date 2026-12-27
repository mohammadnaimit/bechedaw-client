"use client";

import { useCallback, useEffect, useState } from "react";
import { PackageCheck, Truck } from "lucide-react";
import { toast } from "sonner";
import { OrderStatusBadge, PaymentStatusBadge } from "@/components/dashboard/status-badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import api, { getErrorMessage } from "@/lib/api";
import { formatDate, formatTaka, type DashboardOrder } from "@/lib/dashboard-types";

const FILTERS = ["all", "confirmed", "shipped", "delivered", "cancelled", "refunded"];

/** Seller "Sales Orders": confirmed orders waiting to ship, plus history. */
export default function SalesOrdersPage() {
  const [orders, setOrders] = useState<DashboardOrder[]>([]);
  const [filter, setFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState("");

  const load = useCallback(async () => {
    try {
      const query = filter === "all" ? "" : `?status=${filter}`;
      const { data } = await api.get<{ orders: DashboardOrder[] }>(`/api/orders/sales${query}`);
      setOrders(data.orders);
    } catch (err) {
      toast.error("Could not load sales", { description: getErrorMessage(err) });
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
      toast.success(`Order marked ${status}`, {
        description: "The buyer has been notified.",
      });
      await load();
    } catch (err) {
      toast.error("Could not update order", { description: getErrorMessage(err) });
    } finally {
      setBusyId("");
    }
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <div className="mb-6">
        <h1 className="text-2xl font-extrabold tracking-tight">Sales Orders</h1>
        <p className="mt-1 text-muted-foreground">
          Ship confirmed orders and track deliveries. You are paid once the buyer confirms
          delivery.
        </p>
      </div>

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
            <div key={i} className="h-24 animate-pulse rounded-2xl bg-muted" />
          ))}
        </div>
      ) : orders.length === 0 ? (
        <Card className="rounded-2xl border-dashed">
          <CardContent className="py-12 text-center text-sm text-muted-foreground">
            No {filter === "all" ? "" : filter} sales orders.
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {orders.map((order) => {
            const buyer = typeof order.buyerId === "object" ? order.buyerId : null;
            return (
              <Card
                key={order._id}
                className="rounded-2xl transition hover:border-primary/30 hover:shadow-md"
              >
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
                      {buyer?.name ? `Buyer: ${buyer.name} · ` : ""}
                      {formatDate(order.createdAt)}
                    </p>
                    <p className="line-clamp-1 text-xs text-muted-foreground">
                      Ship to: {order.shippingAddress}
                    </p>
                    <div className="mt-1.5 flex gap-2">
                      <OrderStatusBadge status={order.status} />
                      <PaymentStatusBadge status={order.paymentStatus} />
                    </div>
                  </div>

                  <div className="flex flex-col items-end gap-2">
                    <p className="font-extrabold">{formatTaka(order.amount)}</p>
                    <div className="flex gap-2">
                      {order.status === "confirmed" && order.paymentStatus === "paid" && (
                        <Button
                          size="sm"
                          className="rounded-full"
                          onClick={() => void changeStatus(order, "shipped")}
                          disabled={busyId === order._id}
                        >
                          <Truck className="size-4" />
                          {busyId === order._id ? "Saving…" : "Mark shipped"}
                        </Button>
                      )}
                      {order.status === "shipped" && (
                        <Button
                          size="sm"
                          variant="outline"
                          className="rounded-full"
                          onClick={() => void changeStatus(order, "delivered")}
                          disabled={busyId === order._id}
                        >
                          <PackageCheck className="size-4" /> Mark delivered
                        </Button>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
