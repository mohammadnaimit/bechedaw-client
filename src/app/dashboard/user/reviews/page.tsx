"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight, MessageSquareText, Star } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import api, { getErrorMessage } from "@/lib/api";
import { formatDate, type MyReview } from "@/lib/dashboard-types";

/** "My Reviews" — every review the signed-in buyer has written (GET /api/reviews/mine). */
export default function MyReviewsPage() {
  const [reviews, setReviews] = useState<MyReview[] | null>(null);

  useEffect(() => {
    let active = true;
    void (async () => {
      try {
        const { data } = await api.get<{ reviews: MyReview[] }>("/api/reviews/mine");
        if (active) setReviews(data.reviews);
      } catch (err) {
        toast.error("Could not load reviews", { description: getErrorMessage(err) });
        if (active) setReviews([]);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <div className="mb-6">
        <h1 className="text-2xl font-extrabold tracking-tight">My Reviews</h1>
        <p className="mt-1 text-muted-foreground">
          Feedback you left for sellers after delivered orders.
        </p>
      </div>

      {reviews === null ? (
        <div className="space-y-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="h-32 animate-pulse rounded-2xl bg-muted" />
          ))}
        </div>
      ) : reviews.length === 0 ? (
        <Card className="rounded-2xl border-dashed">
          <CardContent className="flex flex-col items-center py-16 text-center">
            <span className="flex size-14 items-center justify-center rounded-2xl bg-saffron/20 text-saffron-foreground">
              <MessageSquareText className="size-7" />
            </span>
            <p className="mt-4 font-semibold">You have not written any reviews yet</p>
            <p className="mt-1 max-w-sm text-sm text-muted-foreground">
              Once an order is delivered, open its details page and share how it went.
            </p>
            <Button asChild className="mt-5 rounded-full">
              <Link href="/dashboard/user/orders">Go to my orders</Link>
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {reviews.map((review) => {
            const listing = typeof review.listingId === "object" ? review.listingId : null;
            const seller = typeof review.sellerId === "object" ? review.sellerId : null;
            const sellerName = seller ? seller.businessName || seller.name : "the seller";
            return (
              <Card key={review._id} className="rounded-2xl">
                <CardContent className="flex flex-wrap items-start gap-4 p-5">
                  {listing?.images?.[0] ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={listing.images[0]}
                      alt=""
                      className="size-16 shrink-0 rounded-xl object-cover"
                    />
                  ) : (
                    <span className="flex size-16 shrink-0 items-center justify-center rounded-xl bg-muted text-muted-foreground">
                      <Star className="size-6" />
                    </span>
                  )}
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                      <p className="font-semibold">
                        {listing ? listing.title : "Reviewed purchase"}
                      </p>
                      <span className="text-xs text-muted-foreground">· {sellerName}</span>
                    </div>
                    <div className="mt-1.5 flex items-center gap-1" aria-label={`${review.rating} out of 5 stars`}>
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
                    <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                      {review.comment || "No written comment."}
                    </p>
                  </div>
                  {review.orderId && (
                    <Button asChild size="sm" variant="outline" className="rounded-full">
                      <Link href={`/dashboard/user/orders/${review.orderId}`}>
                        View order <ArrowRight className="size-3.5" />
                      </Link>
                    </Button>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
