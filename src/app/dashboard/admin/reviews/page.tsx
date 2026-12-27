"use client";

import { useCallback, useEffect, useState } from "react";
import { MessageSquareText, Star, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import api, { getErrorMessage } from "@/lib/api";
import type { AdminReview } from "@/lib/admin-types";
import { formatDate } from "@/lib/dashboard-types";

const RATING_FILTERS = ["all", "5", "4", "3", "2", "1"];

/**
 * Admin review moderation (GET /api/reviews). Shows rating distribution and
 * lets an admin remove abusive reviews (DELETE /api/reviews/:id).
 */
export default function AdminReviewsPage() {
  const [reviews, setReviews] = useState<AdminReview[] | null>(null);
  const [ratingFilter, setRatingFilter] = useState("all");
  const [deleting, setDeleting] = useState<AdminReview | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    try {
      const { data } = await api.get<{ reviews: AdminReview[] }>("/api/reviews");
      setReviews(data.reviews);
      setError("");
    } catch (err) {
      setError(getErrorMessage(err));
      setReviews([]);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  async function confirmDelete() {
    if (!deleting) return;
    setBusy(true);
    try {
      await api.delete(`/api/reviews/${deleting._id}`);
      toast.success("Review removed");
      setDeleting(null);
      await load();
    } catch (err) {
      toast.error("Could not remove review", { description: getErrorMessage(err) });
    } finally {
      setBusy(false);
    }
  }

  const list = reviews ?? [];
  const total = list.length;
  const average = total > 0 ? list.reduce((sum, r) => sum + r.rating, 0) / total : 0;
  const countFor = (star: number) => list.filter((r) => r.rating === star).length;
  const visible =
    ratingFilter === "all" ? list : list.filter((r) => r.rating === Number(ratingFilter));

  return (
    <div className="space-y-5">
      {/* Rating overview */}
      <div className="grid gap-4 lg:grid-cols-[260px_minmax(0,1fr)]">
        <Card className="rounded-2xl">
          <CardContent className="flex h-full flex-col items-center justify-center p-6 text-center">
            <p className="text-4xl font-extrabold tracking-tight">
              {total > 0 ? average.toFixed(1) : "—"}
            </p>
            <div className="mt-1 flex items-center gap-0.5" aria-hidden>
              {Array.from({ length: 5 }).map((_, i) => (
                <Star
                  key={i}
                  className={
                    i < Math.round(average)
                      ? "size-4 fill-saffron text-saffron"
                      : "size-4 text-muted"
                  }
                />
              ))}
            </div>
            <p className="mt-2 text-sm text-muted-foreground">
              {total} review{total === 1 ? "" : "s"} from delivered orders
            </p>
          </CardContent>
        </Card>

        <Card className="rounded-2xl">
          <CardContent className="space-y-2.5 p-5">
            {[5, 4, 3, 2, 1].map((star) => {
              const n = countFor(star);
              return (
                <div key={star} className="flex items-center gap-3 text-sm">
                  <span className="flex w-10 shrink-0 items-center gap-1 font-medium">
                    {star} <Star className="size-3.5 fill-saffron text-saffron" />
                  </span>
                  <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-muted">
                    <div
                      className="h-full rounded-full bg-saffron transition-all"
                      style={{ width: `${total > 0 ? (n / total) * 100 : 0}%` }}
                    />
                  </div>
                  <span className="w-8 shrink-0 text-right text-xs text-muted-foreground">{n}</span>
                </div>
              );
            })}
          </CardContent>
        </Card>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {RATING_FILTERS.map((f) => (
          <Button
            key={f}
            size="sm"
            variant={ratingFilter === f ? "default" : "outline"}
            className="rounded-full"
            onClick={() => setRatingFilter(f)}
          >
            {f === "all" ? "All ratings" : `${f} ★`}
          </Button>
        ))}
        <span className="ml-auto text-sm text-muted-foreground">
          Showing {visible.length} of {total}
        </span>
      </div>

      {reviews === null ? (
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-28 animate-pulse rounded-2xl bg-muted" />
          ))}
        </div>
      ) : error ? (
        <div className="rounded-xl border border-destructive/40 bg-destructive/10 p-4 text-sm">
          {error}
        </div>
      ) : visible.length === 0 ? (
        <Card className="rounded-2xl border-dashed">
          <CardContent className="flex flex-col items-center py-12 text-center">
            <span className="flex size-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
              <MessageSquareText className="size-5" />
            </span>
            <p className="mt-3 text-sm text-muted-foreground">
              {total === 0 ? "No reviews have been written yet." : "No reviews with this rating."}
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {visible.map((review) => {
            const reviewer =
              typeof review.reviewerId === "object" && review.reviewerId ? review.reviewerId : null;
            const seller =
              typeof review.sellerId === "object" && review.sellerId ? review.sellerId : null;
            const listing =
              typeof review.listingId === "object" && review.listingId ? review.listingId : null;
            return (
              <Card key={review._id} className="rounded-2xl">
                <CardContent className="flex flex-wrap items-start gap-4 p-4">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                      <span className="inline-flex items-center gap-1 rounded-full bg-saffron/20 px-2.5 py-0.5 text-xs font-bold text-saffron-foreground">
                        {review.rating} <Star className="size-3 fill-saffron text-saffron" />
                      </span>
                      <p className="font-semibold">
                        {listing ? listing.title : "Reviewed purchase"}
                      </p>
                      <span className="text-xs text-muted-foreground">
                        · {formatDate(review.createdAt)}
                      </span>
                    </div>
                    <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                      {review.comment || "No written comment."}
                    </p>
                    <p className="mt-2 text-xs text-muted-foreground">
                      By <span className="font-medium text-foreground">{reviewer?.name ?? "Unknown"}</span>
                      {reviewer?.email ? ` (${reviewer.email})` : ""} · Seller:{" "}
                      {seller ? seller.businessName || seller.name : "Unknown"}
                    </p>
                  </div>
                  <Button
                    size="sm"
                    variant="outline"
                    className="rounded-full text-destructive hover:text-destructive"
                    onClick={() => setDeleting(review)}
                  >
                    <Trash2 className="size-4" /> Remove
                  </Button>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      <Dialog open={!!deleting} onOpenChange={(open) => !open && setDeleting(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Remove this review?</DialogTitle>
            <DialogDescription>
              The review and its rating will be permanently deleted from the listing, the seller
              profile and this moderation list.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleting(null)}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={() => void confirmDelete()} disabled={busy}>
              {busy ? "Removing…" : "Remove review"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
