"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import {
  ArrowLeft,
  CreditCard,
  Download,
  ExternalLink,
  MapPin,
  PackageCheck,
  RefreshCw,
  Star,
  Store,
  Truck,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";
import OrderTimeline from "@/components/dashboard/order-timeline";
import ReviewDialog from "@/components/dashboard/review-dialog";
import { OrderStatusBadge, PaymentStatusBadge } from "@/components/dashboard/status-badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import api, { getErrorMessage } from "@/lib/api";
import {
  formatDate,
  formatDateTime,
  formatTaka,
  shortOrderId,
  type DashboardOrder,
  type OrderDetailsResponse,
  type OrderPaymentRecord,
} from "@/lib/dashboard-types";

/**
 * Buyer order details: listing + seller info, amount breakdown, payment
 * record, status timeline and every action (pay, cancel, confirm delivery,
 * review, download receipt).
 */
export default function OrderDetails({ orderId }: { orderId: string }) {
  const [data, setData] = useState<OrderDetailsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState("");
  const [reviewOpen, setReviewOpen] = useState(false);
  const [cancelConfirm, setCancelConfirm] = useState(false);
  const [tick, setTick] = useState(0);

  useEffect(() => {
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

  const reload = useCallback(() => setTick((t) => t + 1), []);

  async function changeStatus(order: DashboardOrder, status: string, message: string) {
    setBusy(status);
    try {
      await api.patch(`/api/orders/${order._id}/status`, { status });
      toast.success(message);
      reload();
    } catch (err) {
      toast.error("Could not update order", { description: getErrorMessage(err) });
    } finally {
      setBusy("");
    }
  }

  async function payNow(order: DashboardOrder) {
    setBusy("pay");
    try {
      const { data: checkout } = await api.post<{ url: string }>("/api/payments/checkout", {
        orderId: order._id,
      });
      window.location.href = checkout.url; // Stripe hosted checkout
    } catch (err) {
      toast.error("Could not start checkout", { description: getErrorMessage(err) });
      setBusy("");
    }
  }

  if (loading) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-8">
        <div className="h-5 w-40 animate-pulse rounded bg-muted" />
        <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
          <div className="space-y-6">
            <div className="h-44 animate-pulse rounded-2xl bg-muted" />
            <div className="h-64 animate-pulse rounded-2xl bg-muted" />
          </div>
          <div className="h-80 animate-pulse rounded-2xl bg-muted" />
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="mx-auto flex max-w-lg flex-col items-center px-4 py-20 text-center">
        <div className="flex size-16 items-center justify-center rounded-full bg-muted">
          <PackageCheck className="size-8 text-muted-foreground" />
        </div>
        <h1 className="mt-4 text-2xl font-bold">Could not load this order</h1>
        <p className="mt-2 text-sm text-muted-foreground">{error || "Order not found."}</p>
        <div className="mt-6 flex gap-3">
          <Button variant="outline" onClick={reload}>
            <RefreshCw className="mr-1 size-4" /> Try again
          </Button>
          <Button asChild>
            <Link href="/dashboard/user/orders">Back to my orders</Link>
          </Button>
        </div>
      </div>
    );
  }

  const { order, payments, review } = data;
  const seller = typeof order.sellerId === "object" && order.sellerId ? order.sellerId : null;
  const buyer = typeof order.buyerId === "object" && order.buyerId ? order.buyerId : null;
  const sellerName = seller?.businessName || seller?.name || "Seller";
  const latestPayment: OrderPaymentRecord | undefined =
    payments.find((p) => p.status === "paid") ?? payments[0];
  const canPay = order.status === "pending" && order.paymentStatus === "unpaid";
  const canCancel = canPay;
  const canConfirmDelivery = order.status === "shipped";
  const canReview = order.status === "delivered" && !review;
  const canReceipt = order.paymentStatus === "paid";

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      {/* Breadcrumb / back */}
      <div className="no-print flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/dashboard/user/orders"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="size-4" /> Back to my orders
        </Link>
        <span className="text-xs text-muted-foreground">
          Order placed {formatDate(order.createdAt)}
        </span>
      </div>

      {/* Header */}
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <h1 className="text-2xl font-extrabold tracking-tight">
          Order <span className="text-primary">#{shortOrderId(order._id)}</span>
        </h1>
        <OrderStatusBadge status={order.status} />
        <PaymentStatusBadge status={order.paymentStatus} />
        {order.status === "delivered" && review && (
          <span className="inline-flex items-center gap-1 rounded-full bg-saffron/20 px-2.5 py-0.5 text-xs font-semibold text-saffron-foreground">
            <Star className="size-3 fill-saffron text-saffron" /> Reviewed
          </span>
        )}
      </div>

      <div className="mt-6 grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
        {/* Left column */}
        <div className="space-y-6">
          {/* Item */}
          <Card className="overflow-hidden rounded-2xl">
            <CardContent className="flex flex-wrap items-start gap-4 p-5">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={order.listingImage || "/next.svg"}
                alt={order.listingTitle}
                className="size-24 shrink-0 rounded-xl object-cover sm:size-28"
              />
              <div className="min-w-0 flex-1">
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-primary">
                  Item
                </p>
                <h2 className="mt-1 text-lg font-bold leading-snug">{order.listingTitle}</h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  Quantity: 1 · Unit price: {formatTaka(order.amount)}
                </p>
                {order.listingId && (
                  <Button asChild variant="outline" size="sm" className="mt-3 rounded-full">
                    <Link href={`/listings/${order.listingId}`}>
                      View listing <ExternalLink className="size-3.5" />
                    </Link>
                  </Button>
                )}
              </div>
              <p className="text-xl font-extrabold tracking-tight">{formatTaka(order.amount)}</p>
            </CardContent>
          </Card>

          {/* Seller + shipping */}
          <div className="grid gap-6 sm:grid-cols-2">
            <Card className="rounded-2xl">
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center gap-2 text-base">
                  <Store className="size-4 text-primary" /> Seller
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-1 text-sm">
                <p className="font-semibold">{sellerName}</p>
                {seller?.businessName && seller?.name && (
                  <p className="text-muted-foreground">{seller.name}</p>
                )}
                {seller?.email && <p className="text-muted-foreground">{seller.email}</p>}
                {seller?.phone && <p className="text-muted-foreground">{seller.phone}</p>}
              </CardContent>
            </Card>

            <Card className="rounded-2xl">
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center gap-2 text-base">
                  <MapPin className="size-4 text-primary" /> Shipping address
                </CardTitle>
              </CardHeader>
              <CardContent className="text-sm">
                <p className="font-semibold">{buyer?.name || "Buyer"}</p>
                <p className="mt-1 whitespace-pre-wrap text-muted-foreground">
                  {order.shippingAddress}
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Timeline */}
          <Card className="rounded-2xl">
            <CardHeader className="pb-4">
              <CardTitle className="text-base">Order timeline</CardTitle>
            </CardHeader>
            <CardContent>
              <OrderTimeline order={order} />
            </CardContent>
          </Card>

          {/* Review */}
          {(review || canReview) && (
            <Card className="rounded-2xl">
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center gap-2 text-base">
                  <Star className="size-4 text-saffron" /> Your review
                </CardTitle>
              </CardHeader>
              <CardContent>
                {review ? (
                  <div className="space-y-2">
                    <div className="flex items-center gap-1" aria-label={`${review.rating} out of 5 stars`}>
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star
                          key={i}
                          className={
                            i < review.rating
                              ? "size-4 fill-saffron text-saffron"
                              : "size-4 text-muted"
                          }
                        />
                      ))}
                      <span className="ml-2 text-xs text-muted-foreground">
                        {formatDate(review.createdAt)}
                      </span>
                    </div>
                    <p className="text-sm leading-relaxed text-muted-foreground">
                      {review.comment || "No written comment."}
                    </p>
                  </div>
                ) : (
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <p className="text-sm text-muted-foreground">
                      Your order was delivered — share your experience with the seller.
                    </p>
                    <Button size="sm" onClick={() => setReviewOpen(true)}>
                      <Star className="mr-1 size-4" /> Leave a review
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          )}
        </div>

        {/* Right column: payment summary */}
        <aside className="space-y-6 lg:sticky lg:top-24">
          <Card className="rounded-2xl">
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Payment summary</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <dl className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <dt className="text-muted-foreground">Item price</dt>
                  <dd>{formatTaka(order.amount)}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-muted-foreground">Delivery</dt>
                  <dd className="text-primary">Free</dd>
                </div>
                <div className="flex justify-between border-t pt-2 text-base font-bold">
                  <dt>Total</dt>
                  <dd>{formatTaka(order.amount)}</dd>
                </div>
              </dl>

              <div className="rounded-xl bg-muted/60 p-3 text-xs">
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">Payment status</span>
                  <PaymentStatusBadge status={order.paymentStatus} />
                </div>
                {latestPayment && (
                  <dl className="mt-3 space-y-1.5">
                    <div className="flex justify-between gap-3">
                      <dt className="text-muted-foreground">Method</dt>
                      <dd className="font-medium capitalize">{latestPayment.method}</dd>
                    </div>
                    <div className="flex justify-between gap-3">
                      <dt className="text-muted-foreground">Transaction</dt>
                      <dd className="truncate font-mono text-[11px]" title={latestPayment.transactionId}>
                        {latestPayment.transactionId}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-3">
                      <dt className="text-muted-foreground">Recorded</dt>
                      <dd>{formatDateTime(latestPayment.createdAt)}</dd>
                    </div>
                  </dl>
                )}
                {!latestPayment && (
                  <p className="mt-2 text-muted-foreground">
                    No payment has been recorded for this order yet.
                  </p>
                )}
              </div>

              <div className="space-y-2">
                {canPay && (
                  <Button
                    className="w-full rounded-xl"
                    onClick={() => void payNow(order)}
                    disabled={busy === "pay"}
                  >
                    <CreditCard className="size-4" />
                    {busy === "pay" ? "Redirecting to Stripe…" : "Pay now"}
                  </Button>
                )}
                {canCancel && (
                  <Button
                    variant="outline"
                    className="w-full rounded-xl text-destructive"
                    onClick={() => setCancelConfirm(true)}
                    disabled={busy === "cancelled"}
                  >
                    <XCircle className="size-4" /> Cancel order
                  </Button>
                )}
                {canConfirmDelivery && (
                  <Button
                    className="w-full rounded-xl"
                    onClick={() =>
                      void changeStatus(order, "delivered", "Delivery confirmed — enjoy!")
                    }
                    disabled={busy === "delivered"}
                  >
                    <PackageCheck className="size-4" />
                    {busy === "delivered" ? "Updating…" : "Mark as Delivered"}
                  </Button>
                )}
                {order.status === "confirmed" && (
                  <p className="flex items-start gap-2 rounded-xl bg-secondary/70 px-3 py-2 text-xs text-secondary-foreground">
                    <Truck className="mt-0.5 size-4 shrink-0" />
                    Payment received. The seller is preparing your item — you can confirm
                    delivery once it arrives.
                  </p>
                )}
                {canReview && (
                  <Button
                    variant="outline"
                    className="w-full rounded-xl"
                    onClick={() => setReviewOpen(true)}
                  >
                    <Star className="size-4" /> Leave a review
                  </Button>
                )}
                {canReceipt && (
                  <Button asChild variant="outline" className="w-full rounded-xl">
                    <Link href={`/dashboard/user/orders/${order._id}/receipt`}>
                      <Download className="size-4" /> Download receipt
                    </Link>
                  </Button>
                )}
                {!canPay && !canCancel && !canConfirmDelivery && !canReceipt && !canReview && (
                  <p className="text-center text-xs text-muted-foreground">
                    No actions are available for this order.
                  </p>
                )}
              </div>
            </CardContent>
          </Card>
        </aside>
      </div>

      <ReviewDialog
        order={reviewOpen ? { _id: order._id, listingTitle: order.listingTitle } : null}
        onClose={() => setReviewOpen(false)}
        onSubmitted={reload}
      />

      {/* Destructive action needs an explicit confirmation (assignment UI rule). */}
      <Dialog open={cancelConfirm} onOpenChange={(open) => !open && setCancelConfirm(false)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Cancel this order?</DialogTitle>
            <DialogDescription>
              &ldquo;{order.listingTitle}&rdquo; will be cancelled. This cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setCancelConfirm(false)}>
              Keep order
            </Button>
            <Button
              variant="destructive"
              onClick={() => {
                setCancelConfirm(false);
                void changeStatus(order, "cancelled", "Order cancelled");
              }}
              disabled={busy === "cancelled"}
            >
              {busy === "cancelled" ? "Cancelling…" : "Cancel order"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
