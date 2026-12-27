"use client";

import { useCallback, useEffect, useState } from "react";
import { Truck, PackageCheck } from "lucide-react";
import { toast } from "sonner";
import RequireAuth from "@/components/auth/require-auth";
import { OrderStatusBadge, PaymentStatusBadge } from "@/components/dashboard/status-badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import api, { getErrorMessage } from "@/lib/api";
import { formatDate, formatTaka, type DashboardOrder } from "@/lib/dashboard-types";

const FILTERS = ["all", "confirmed", "shipped", "delivered", "cancelled", "refunded"];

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
    <RequireAuth roles={["seller"]}>
      <div className="mx-auto max-w-6xl px-4 py-8">
        <div className="mb-6">
          <h1 className="text-2xl font-bold tracking-tight">Sales Orders</h1>
          <p className="mt-1 text-muted-foreground">
            Ship confirmed orders and track deliveries. You are paid once the buyer
            confirms delivery.
          </p>
        </div>

        <div className="mb-4 flex flex-wrap gap-2">
          {FILTERS.map((f) => (
            <Button
              key={f}
              size="sm"
              variant={filter === f ? "default" : "outline"}
              onClick={() => setFilter(f)}
            >
              {f}
            </Button>
          ))}
        </div>

        {loading ? (
          <div className="space-y-3">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="h-24 animate-pulse rounded-xl bg-muted" />
            ))}
          </div>
        ) : orders.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center text-sm text-muted-foreground">
              No {filter === "all" ? "" : filter} sales orders.
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-3">
            {orders.map((order) => {
              const buyer = typeof order.buyerId === "object" ? order.buyerId?.name : "";
              return (
                <Card key={order._id}>
                  <CardContent className="flex flex-wrap items-center gap-4 p-4">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={order.listingImage || "/next.svg"}
                      alt=""
                      className="size-16 shrink-0 rounded-md object-cover"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-medium">{order.listingTitle}</p>
                      <p className="text-sm text-muted-foreground">
                        {buyer ? `Buyer: ${buyer} · ` : ""}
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
                      <p className="font-semibold">{formatTaka(order.amount)}</p>
                      <div className="flex gap-2">
                        {order.status === "confirmed" && order.paymentStatus === "paid" && (
                          <Button
                            size="sm"
                            onClick={() => void changeStatus(order, "shipped")}
                            disabled={busyId === order._id}
                          >
                            <Truck className="mr-1 size-4" />
                            {busyId === order._id ? "Saving…" : "Mark shipped"}
                          </Button>
                        )}
                        {order.status === "shipped" && (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => void changeStatus(order, "delivered")}
                            disabled={busyId === order._id}
                          >
                            <PackageCheck className="mr-1 size-4" /> Mark delivered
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
    </RequireAuth>
  );
}
