"use client";

import { useCallback, useEffect, useState } from "react";
import {
  CheckCircle2,
  Eye,
  RotateCcw,
  Search,
  Truck,
  X,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";
import OrderDetailsDialog from "@/components/dashboard/order-details-dialog";
import { OrderStatusBadge, PaymentStatusBadge } from "@/components/dashboard/status-badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import api, { getErrorMessage } from "@/lib/api";
import { formatDate, formatTaka, shortOrderId, type DashboardOrder } from "@/lib/dashboard-types";

const STATUSES = ["all", "pending", "confirmed", "shipped", "delivered", "cancelled", "refunded"];
const PAYMENTS = ["all", "unpaid", "paid", "failed", "refunded"];

/**
 * Admin order management: search (order id, listing, buyer, seller), filter by
 * status / payment / date range, inspect an order's full record and override
 * its status (ship, deliver, refund, cancel).
 */
export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<DashboardOrder[]>([]);
  const [status, setStatus] = useState("all");
  const [payment, setPayment] = useState("all");
  const [q, setQ] = useState("");
  const [search, setSearch] = useState("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState("");
  const [detailId, setDetailId] = useState<string | null>(null);
  const [tick, setTick] = useState(0);

  // Debounce the free-text search box.
  useEffect(() => {
    const timer = setTimeout(() => setSearch(q.trim()), 350);
    return () => clearTimeout(timer);
  }, [q]);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (status !== "all") params.set("status", status);
      if (payment !== "all") params.set("paymentStatus", payment);
      if (search) params.set("q", search);
      if (from) params.set("from", from);
      if (to) params.set("to", to);
      const { data } = await api.get<{ orders: DashboardOrder[] }>(
        `/api/orders?${params.toString()}`,
      );
      setOrders(data.orders);
    } catch (err) {
      toast.error("Could not load orders", { description: getErrorMessage(err) });
    } finally {
      setLoading(false);
    }
  }, [status, payment, search, from, to]);

  useEffect(() => {
    void load();
  }, [load, tick]);

  const hasFilters = status !== "all" || payment !== "all" || !!q || !!from || !!to;

  function clearFilters() {
    setStatus("all");
    setPayment("all");
    setQ("");
    setSearch("");
    setFrom("");
    setTo("");
  }

  async function setOrderStatus(order: DashboardOrder, next: string) {
    setBusyId(order._id);
    try {
      await api.patch(`/api/orders/${order._id}/status`, { status: next });
      toast.success(`Order ${next}`, { description: "Both parties were notified." });
      setTick((t) => t + 1);
    } catch (err) {
      toast.error("Could not update order", { description: getErrorMessage(err) });
    } finally {
      setBusyId("");
    }
  }

  return (
    <div className="space-y-4">
      {/* Filters */}
      <Card className="rounded-2xl">
        <CardContent className="space-y-3 p-4">
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative min-w-56 flex-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Search order id, listing, buyer or seller…"
                className="rounded-full pl-9"
                aria-label="Search orders"
              />
            </div>
            <Select value={status} onValueChange={setStatus}>
              <SelectTrigger className="w-36 rounded-full">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                {STATUSES.map((s) => (
                  <SelectItem key={s} value={s} className="capitalize">
                    {s}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={payment} onValueChange={setPayment}>
              <SelectTrigger className="w-36 rounded-full">
                <SelectValue placeholder="Payment" />
              </SelectTrigger>
              <SelectContent>
                {PAYMENTS.map((p) => (
                  <SelectItem key={p} value={p} className="capitalize">
                    {p}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="flex flex-wrap items-end gap-3">
            <div className="space-y-1">
              <Label htmlFor="orders-from" className="text-xs text-muted-foreground">
                From date
              </Label>
              <Input
                id="orders-from"
                type="date"
                value={from}
                onChange={(e) => setFrom(e.target.value)}
                className="h-9 w-40 rounded-full"
              />
            </div>
            <div className="space-y-1">
              <Label htmlFor="orders-to" className="text-xs text-muted-foreground">
                To date
              </Label>
              <Input
                id="orders-to"
                type="date"
                value={to}
                onChange={(e) => setTo(e.target.value)}
                className="h-9 w-40 rounded-full"
              />
            </div>
            {hasFilters && (
              <Button variant="ghost" size="sm" className="rounded-full" onClick={clearFilters}>
                <X className="size-4" /> Clear filters
              </Button>
            )}
            <span className="ml-auto text-sm text-muted-foreground">
              {orders.length} order{orders.length === 1 ? "" : "s"}
            </span>
          </div>
        </CardContent>
      </Card>

      {loading ? (
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-24 animate-pulse rounded-2xl bg-muted" />
          ))}
        </div>
      ) : orders.length === 0 ? (
        <Card className="rounded-2xl border-dashed">
          <CardContent className="py-12 text-center text-sm text-muted-foreground">
            No orders match these filters.
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {orders.map((order) => {
            const buyer = typeof order.buyerId === "object" ? order.buyerId : null;
            const seller = typeof order.sellerId === "object" ? order.sellerId : null;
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
                    className="size-14 shrink-0 rounded-xl object-cover"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-semibold">{order.listingTitle}</p>
                    <p className="truncate text-sm text-muted-foreground">
                      #{shortOrderId(order._id)} ·{" "}
                      {buyer && seller ? `${buyer.name} → ${seller.businessName || seller.name} · ` : ""}
                      {formatDate(order.createdAt)}
                    </p>
                    <div className="mt-1.5 flex gap-2">
                      <OrderStatusBadge status={order.status} />
                      <PaymentStatusBadge status={order.paymentStatus} />
                    </div>
                  </div>

                  <p className="w-24 shrink-0 text-right font-extrabold">{formatTaka(order.amount)}</p>

                  <div className="flex flex-wrap gap-2">
                    <Button
                      size="sm"
                      variant="secondary"
                      className="rounded-full"
                      onClick={() => setDetailId(order._id)}
                    >
                      <Eye className="size-4" /> View
                    </Button>
                    {order.status === "confirmed" && (
                      <Button
                        size="sm"
                        variant="outline"
                        className="rounded-full"
                        onClick={() => void setOrderStatus(order, "shipped")}
                        disabled={busyId === order._id}
                      >
                        <Truck className="size-4" /> Ship
                      </Button>
                    )}
                    {order.status === "shipped" && (
                      <Button
                        size="sm"
                        variant="outline"
                        className="rounded-full"
                        onClick={() => void setOrderStatus(order, "delivered")}
                        disabled={busyId === order._id}
                      >
                        <CheckCircle2 className="size-4" /> Deliver
                      </Button>
                    )}
                    {order.paymentStatus === "paid" && order.status !== "refunded" && (
                      <Button
                        size="sm"
                        variant="outline"
                        className="rounded-full"
                        onClick={() => void setOrderStatus(order, "refunded")}
                        disabled={busyId === order._id}
                      >
                        <RotateCcw className="size-4" /> Refund
                      </Button>
                    )}
                    {["pending", "confirmed"].includes(order.status) &&
                      order.paymentStatus !== "paid" && (
                        <Button
                          size="sm"
                          variant="outline"
                          className="rounded-full text-destructive hover:text-destructive"
                          onClick={() => void setOrderStatus(order, "cancelled")}
                          disabled={busyId === order._id}
                        >
                          <XCircle className="size-4" /> Cancel
                        </Button>
                      )}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      <OrderDetailsDialog orderId={detailId} onClose={() => setDetailId(null)} />
    </div>
  );
}
