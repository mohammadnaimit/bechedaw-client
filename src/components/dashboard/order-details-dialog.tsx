"use client";

import { useEffect, useState } from "react";
import { CreditCard, MapPin, RefreshCw, Star, Store, UserRound } from "lucide-react";
import OrderTimeline from "@/components/dashboard/order-timeline";
import { OrderStatusBadge, PaymentStatusBadge } from "@/components/dashboard/status-badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import api, { getErrorMessage } from "@/lib/api";
import {
  formatDateTime,
  formatTaka,
  shortOrderId,
  type OrderDetailsResponse,
} from "@/lib/dashboard-types";

/**
 * Admin order detail dialog: loads GET /api/orders/:id and shows the item,
 * parties, shipping address, status timeline, payment records and review.
 */
export default function OrderDetailsDialog({
  orderId,
  onClose,
}: {
  orderId: string | null;
  onClose: () => void;
}) {
  const [data, setData] = useState<OrderDetailsResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [tick, setTick] = useState(0);

  useEffect(() => {
    if (!orderId) {
      setData(null);
      setError("");
      return;
    }
    let active = true;
    setLoading(true);
    setError("");
    void (async () => {
      try {
        const response = await api.get<OrderDetailsResponse>(`/api/orders/${orderId}`);
        if (active) setData(response.data);
      } catch (err) {
        if (active) setError(getErrorMessage(err));
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [orderId, tick]);

  const order = data?.order;
  const buyer = order && typeof order.buyerId === "object" ? order.buyerId : null;
  const seller = order && typeof order.sellerId === "object" ? order.sellerId : null;

  return (
    <Dialog open={!!orderId} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>
            Order {order ? <span className="text-primary">#{shortOrderId(order._id)}</span> : "details"}
          </DialogTitle>
          <DialogDescription>
            Full order record: parties, payment records, review and status history.
          </DialogDescription>
        </DialogHeader>

        {loading ? (
          <div className="space-y-3">
            <div className="h-24 animate-pulse rounded-2xl bg-muted" />
            <div className="h-40 animate-pulse rounded-2xl bg-muted" />
          </div>
        ) : error || !data || !order ? (
          <div className="flex flex-col items-center py-10 text-center">
            <p className="text-sm text-muted-foreground">{error || "Order not found."}</p>
            <Button variant="outline" size="sm" className="mt-4 rounded-full" onClick={() => setTick((t) => t + 1)}>
              <RefreshCw className="size-3.5" /> Try again
            </Button>
          </div>
        ) : (
          <div className="space-y-5">
            {/* Item */}
            <div className="flex flex-wrap items-center gap-4 rounded-2xl bg-secondary/50 p-4">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={order.listingImage || "/next.svg"}
                alt=""
                className="size-20 shrink-0 rounded-xl object-cover"
              />
              <div className="min-w-0 flex-1">
                <p className="font-bold leading-snug">{order.listingTitle}</p>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  Placed {formatDateTime(order.createdAt)}
                </p>
                <div className="mt-2 flex flex-wrap gap-2">
                  <OrderStatusBadge status={order.status} />
                  <PaymentStatusBadge status={order.paymentStatus} />
                </div>
              </div>
              <p className="text-xl font-extrabold">{formatTaka(order.amount)}</p>
            </div>

            {/* Parties */}
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-xl border p-3 text-sm">
                <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  <UserRound className="size-3.5 text-primary" /> Buyer
                </p>
                <p className="mt-1.5 font-semibold">{buyer?.name || "Buyer"}</p>
                {buyer?.email && <p className="text-muted-foreground">{buyer.email}</p>}
              </div>
              <div className="rounded-xl border p-3 text-sm">
                <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  <Store className="size-3.5 text-primary" /> Seller
                </p>
                <p className="mt-1.5 font-semibold">
                  {seller?.businessName || seller?.name || "Seller"}
                </p>
                {seller?.email && <p className="text-muted-foreground">{seller.email}</p>}
              </div>
            </div>

            <div className="rounded-xl border p-3 text-sm">
              <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                <MapPin className="size-3.5 text-primary" /> Shipping address
              </p>
              <p className="mt-1.5 whitespace-pre-wrap">{order.shippingAddress || "—"}</p>
            </div>

            {/* Payment records */}
            <div>
              <p className="mb-2 flex items-center gap-1.5 text-sm font-semibold">
                <CreditCard className="size-4 text-primary" /> Payment records ({data.payments.length})
              </p>
              {data.payments.length === 0 ? (
                <p className="rounded-xl border border-dashed p-4 text-center text-sm text-muted-foreground">
                  No payment records for this order.
                </p>
              ) : (
                <div className="divide-y rounded-xl border text-sm">
                  {data.payments.map((payment) => (
                    <div key={payment._id} className="flex flex-wrap items-center gap-2 p-3">
                      <div className="min-w-0 flex-1">
                        <p className="truncate font-mono text-xs">{payment.transactionId}</p>
                        <p className="text-xs text-muted-foreground">
                          {formatDateTime(payment.createdAt)} · {payment.method}
                        </p>
                      </div>
                      <span className="font-semibold">{formatTaka(payment.amount)}</span>
                      <span className="rounded-full border px-2 py-0.5 text-xs font-medium capitalize">
                        {payment.status}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Review */}
            {data.review && (
              <div className="rounded-xl border p-3">
                <p className="flex items-center gap-1.5 text-sm font-semibold">
                  <Star className="size-4 fill-saffron text-saffron" /> Buyer review
                </p>
                <div className="mt-1.5 flex items-center gap-1">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star
                      key={i}
                      className={
                        i < data.review!.rating
                          ? "size-3.5 fill-saffron text-saffron"
                          : "size-3.5 text-muted"
                      }
                    />
                  ))}
                  <span className="ml-2 text-xs text-muted-foreground">
                    {formatDateTime(data.review.createdAt)}
                  </span>
                </div>
                <p className="mt-1.5 text-sm text-muted-foreground">
                  {data.review.comment || "No written comment."}
                </p>
              </div>
            )}

            {/* Timeline */}
            <div>
              <p className="mb-3 text-sm font-semibold">Status timeline</p>
              <OrderTimeline order={order} />
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
