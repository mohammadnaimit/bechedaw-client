"use client";

import { useCallback, useEffect, useState } from "react";
import { CheckCircle2, RotateCcw, Truck, XCircle } from "lucide-react";
import { toast } from "sonner";
import { OrderStatusBadge, PaymentStatusBadge } from "@/components/dashboard/status-badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import api, { getErrorMessage } from "@/lib/api";
import { formatDate, formatTaka, type DashboardOrder } from "@/lib/dashboard-types";

const STATUSES = ["all", "pending", "confirmed", "shipped", "delivered", "cancelled", "refunded"];
const PAYMENTS = ["all", "unpaid", "paid", "failed", "refunded"];

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<DashboardOrder[]>([]);
  const [status, setStatus] = useState("all");
  const [payment, setPayment] = useState("all");
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (status !== "all") params.set("status", status);
      if (payment !== "all") params.set("paymentStatus", payment);
      const { data } = await api.get<{ orders: DashboardOrder[] }>(
        `/api/orders?${params.toString()}`,
      );
      setOrders(data.orders);
    } catch (err) {
      toast.error("Could not load orders", { description: getErrorMessage(err) });
    } finally {
      setLoading(false);
    }
  }, [status, payment]);

  useEffect(() => {
    void load();
  }, [load]);

  async function setOrderStatus(order: DashboardOrder, next: string) {
    const label = next === "refunded" ? "refund" : `mark ${next}`;
    if (!window.confirm(`${label.charAt(0).toUpperCase() + label.slice(1)} this order?`)) return;
    setBusyId(order._id);
    try {
      await api.patch(`/api/orders/${order._id}/status`, { status: next });
      toast.success(`Order ${next}`, { description: "Both parties were notified." });
      await load();
    } catch (err) {
      toast.error("Could not update order", { description: getErrorMessage(err) });
    } finally {
      setBusyId("");
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <Select value={status} onValueChange={setStatus}>
          <SelectTrigger className="w-40">
            <SelectValue placeholder="Order status" />
          </SelectTrigger>
          <SelectContent>
            {STATUSES.map((s) => (
              <SelectItem key={s} value={s}>
                {s}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={payment} onValueChange={setPayment}>
          <SelectTrigger className="w-40">
            <SelectValue placeholder="Payment" />
          </SelectTrigger>
          <SelectContent>
            {PAYMENTS.map((p) => (
              <SelectItem key={p} value={p}>
                {p}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <span className="ml-auto text-sm text-muted-foreground">
          {orders.length} order{orders.length === 1 ? "" : "s"}
        </span>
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
            No orders match these filters.
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {orders.map((order) => {
            const buyer =
              typeof order.buyerId === "object" ? order.buyerId?.name : "";
            const seller =
              typeof order.sellerId === "object" ? order.sellerId?.name : "";
            return (
              <Card key={order._id}>
                <CardContent className="flex flex-wrap items-center gap-4 p-4">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={order.listingImage || "/next.svg"}
                    alt=""
                    className="size-14 shrink-0 rounded-md object-cover"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium">{order.listingTitle}</p>
                    <p className="text-sm text-muted-foreground">
                      {buyer && seller ? `${buyer} → ${seller} · ` : ""}
                      {formatDate(order.createdAt)}
                    </p>
                    <div className="mt-1.5 flex gap-2">
                      <OrderStatusBadge status={order.status} />
                      <PaymentStatusBadge status={order.paymentStatus} />
                    </div>
                  </div>

                  <p className="w-24 text-right font-semibold">{formatTaka(order.amount)}</p>

                  <div className="flex flex-wrap gap-2">
                    {order.status === "confirmed" && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => void setOrderStatus(order, "shipped")}
                        disabled={busyId === order._id}
                      >
                        <Truck className="mr-1 size-4" /> Ship
                      </Button>
                    )}
                    {order.status === "shipped" && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => void setOrderStatus(order, "delivered")}
                        disabled={busyId === order._id}
                      >
                        <CheckCircle2 className="mr-1 size-4" /> Deliver
                      </Button>
                    )}
                    {order.paymentStatus === "paid" && order.status !== "refunded" && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => void setOrderStatus(order, "refunded")}
                        disabled={busyId === order._id}
                      >
                        <RotateCcw className="mr-1 size-4" /> Refund
                      </Button>
                    )}
                    {["pending", "confirmed"].includes(order.status) &&
                      order.paymentStatus !== "paid" && (
                        <Button
                          size="sm"
                          variant="outline"
                          className="text-destructive"
                          onClick={() => void setOrderStatus(order, "cancelled")}
                          disabled={busyId === order._id}
                        >
                          <XCircle className="mr-1 size-4" /> Cancel
                        </Button>
                      )}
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
