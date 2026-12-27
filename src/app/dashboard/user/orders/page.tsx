"use client";

import { useCallback, useEffect, useState } from "react";
import { CreditCard, PackageCheck, Star, XCircle } from "lucide-react";
import { toast } from "sonner";
import RequireAuth from "@/components/auth/require-auth";
import { OrderStatusBadge, PaymentStatusBadge } from "@/components/dashboard/status-badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import api, { getErrorMessage } from "@/lib/api";
import { formatDate, formatTaka, type DashboardOrder } from "@/lib/dashboard-types";

const FILTERS = ["all", "pending", "confirmed", "shipped", "delivered", "cancelled", "refunded"];

export default function MyOrdersPage() {
  const [orders, setOrders] = useState<DashboardOrder[]>([]);
  const [filter, setFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState("");
  const [reviewFor, setReviewFor] = useState<DashboardOrder | null>(null);
  const [rating, setRating] = useState("5");
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);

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
      window.location.href = data.url; // Stripe hosted checkout
    } catch (err) {
      toast.error("Could not start checkout", { description: getErrorMessage(err) });
      setBusyId("");
    }
  }

  async function submitReview() {
    if (!reviewFor) return;
    setSubmitting(true);
    try {
      await api.post("/api/reviews", {
        orderId: reviewFor._id,
        rating: Number(rating),
        comment: comment.trim(),
      });
      toast.success("Thanks for your review!");
      setReviewFor(null);
      setComment("");
      setRating("5");
      await load();
    } catch (err) {
      toast.error("Could not submit review", { description: getErrorMessage(err) });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <RequireAuth>
      <div className="mx-auto max-w-6xl px-4 py-8">
        <div className="mb-6">
          <h1 className="text-2xl font-bold tracking-tight">My Orders</h1>
          <p className="mt-1 text-muted-foreground">
            Track deliveries, pay for orders and review your purchases.
          </p>
        </div>

        {/* Status filter */}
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
              No {filter === "all" ? "" : filter} orders found.
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-3">
            {orders.map((order) => (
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
                      {formatDate(order.createdAt)} ·{" "}
                      <span className="line-clamp-1">{order.shippingAddress}</span>
                    </p>
                    <div className="mt-1.5 flex gap-2">
                      <OrderStatusBadge status={order.status} />
                      <PaymentStatusBadge status={order.paymentStatus} />
                    </div>
                  </div>

                  <div className="flex flex-col items-end gap-2">
                    <p className="font-semibold">{formatTaka(order.amount)}</p>
                    <div className="flex flex-wrap justify-end gap-2">
                      {order.status === "pending" && order.paymentStatus === "unpaid" && (
                        <>
                          <Button
                            size="sm"
                            onClick={() => void payNow(order)}
                            disabled={busyId === order._id}
                          >
                            <CreditCard className="mr-1 size-4" />
                            {busyId === order._id ? "Redirecting…" : "Pay now"}
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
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
                          onClick={() => void changeStatus(order, "delivered")}
                          disabled={busyId === order._id}
                        >
                          <PackageCheck className="mr-1 size-4" /> Confirm delivery
                        </Button>
                      )}
                      {order.status === "delivered" && order.paymentStatus === "paid" && (
                        <Button size="sm" variant="outline" onClick={() => setReviewFor(order)}>
                          <Star className="mr-1 size-4" /> Review
                        </Button>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* Review dialog */}
      <Dialog open={!!reviewFor} onOpenChange={(open) => !open && setReviewFor(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Review your order</DialogTitle>
            <DialogDescription>{reviewFor?.listingTitle}</DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Rating</Label>
              <Select value={rating} onValueChange={setRating}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {[5, 4, 3, 2, 1].map((n) => (
                    <SelectItem key={n} value={String(n)}>
                      {n} ★
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="comment">Comment (optional)</Label>
              <Textarea
                id="comment"
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                rows={4}
                maxLength={1000}
                placeholder="How was the item and the seller?"
              />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setReviewFor(null)}>
              Cancel
            </Button>
            <Button onClick={() => void submitReview()} disabled={submitting}>
              {submitting ? "Submitting…" : "Submit review"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </RequireAuth>
  );
}
