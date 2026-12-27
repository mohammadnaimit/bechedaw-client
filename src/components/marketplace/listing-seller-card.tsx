"use client";

import { BadgeCheck, CalendarDays, MapPin, Star } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatDate } from "@/lib/dashboard-types";
import {
  reviewerName,
  type ListingSeller,
  type SellerReviewsResponse,
} from "@/lib/marketplace-types";

function Stars({ rating, className = "size-3.5" }: { rating: number; className?: string }) {
  return (
    <span className="inline-flex items-center gap-0.5" aria-label={`${rating} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <Star
          key={n}
          className={
            n <= rating ? `${className} fill-amber-400 text-amber-400` : `${className} text-muted-foreground/30`
          }
        />
      ))}
    </span>
  );
}

/**
 * Seller trust profile on the listing detail page: business identity,
 * aggregated rating with star breakdown and the most recent reviews.
 */
export default function ListingSellerCard({
  seller,
  reviews,
  loading = false,
}: {
  seller: ListingSeller | null;
  reviews: SellerReviewsResponse | null;
  loading?: boolean;
}) {
  if (!seller) return null;

  const summary = reviews?.summary;
  const totalReviews = summary?.totalReviews ?? 0;
  const averageRating = summary?.averageRating ?? 0;
  const breakdown = summary?.breakdown ?? {};
  const recentReviews = reviews?.reviews ?? [];
  const initials = seller.name.slice(0, 2).toUpperCase();

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Sold by</CardTitle>
      </CardHeader>
      <CardContent className="space-y-5">
        {/* Identity */}
        <div className="flex items-start gap-3">
          {seller.image ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={seller.image}
              alt=""
              className="size-12 shrink-0 rounded-full object-cover"
            />
          ) : (
            <div className="flex size-12 shrink-0 items-center justify-center rounded-full bg-primary/10 text-sm font-semibold text-primary">
              {initials}
            </div>
          )}
          <div className="min-w-0">
            <p className="flex flex-wrap items-center gap-1.5 font-semibold">
              <span className="truncate">{seller.businessName || seller.name}</span>
              <BadgeCheck className="size-4 shrink-0 text-primary" />
            </p>
            <p className="text-sm text-muted-foreground">
              {seller.businessName ? `Owner: ${seller.name}` : "Verified seller"}
            </p>
            {seller.createdAt && (
              <p className="mt-0.5 flex items-center gap-1 text-xs text-muted-foreground">
                <CalendarDays className="size-3.5" /> Joined {formatDate(seller.createdAt)}
              </p>
            )}
          </div>
        </div>

        {seller.businessDescription && (
          <p className="text-sm leading-relaxed text-muted-foreground">
            {seller.businessDescription}
          </p>
        )}

        {seller.address && (
          <p className="flex items-center gap-1.5 text-sm text-muted-foreground">
            <MapPin className="size-4 shrink-0" /> {seller.address}
          </p>
        )}

        {/* Rating summary */}
        <div className="rounded-lg border bg-muted/30 p-3">
          {loading && !reviews ? (
            <div className="space-y-2">
              <div className="h-5 w-28 animate-pulse rounded bg-muted" />
              <div className="h-2 w-full animate-pulse rounded bg-muted" />
            </div>
          ) : totalReviews === 0 ? (
            <p className="text-sm text-muted-foreground">
              No reviews yet — this seller has not been rated.
            </p>
          ) : (
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <span className="text-2xl font-bold leading-none">
                  {averageRating.toFixed(1)}
                </span>
                <div>
                  <Stars rating={Math.round(averageRating)} />
                  <p className="text-xs text-muted-foreground">
                    {totalReviews} review{totalReviews === 1 ? "" : "s"}
                  </p>
                </div>
              </div>

              <div className="space-y-1">
                {[5, 4, 3, 2, 1].map((star) => {
                  const count = Number(breakdown[String(star)] ?? 0);
                  const percent = totalReviews > 0 ? (count / totalReviews) * 100 : 0;
                  return (
                    <div key={star} className="flex items-center gap-2 text-xs">
                      <span className="w-3 text-right text-muted-foreground">{star}</span>
                      <Star className="size-3 fill-amber-400 text-amber-400" />
                      <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-muted">
                        <div
                          className="h-full rounded-full bg-amber-400"
                          style={{ width: `${percent}%` }}
                        />
                      </div>
                      <span className="w-5 text-right text-muted-foreground">{count}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Recent reviews */}
        {recentReviews.length > 0 && (
          <div className="space-y-3">
            <p className="text-sm font-medium">Recent reviews</p>
            <ul className="space-y-3">
              {recentReviews.map((review) => (
                <li key={review._id} className="rounded-lg border p-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-sm font-medium">{reviewerName(review)}</span>
                    <Stars rating={review.rating} className="size-3" />
                  </div>
                  {typeof review.listingId === "object" && review.listingId?.title && (
                    <Badge variant="secondary" className="mt-1.5 max-w-full truncate font-normal">
                      {review.listingId.title}
                    </Badge>
                  )}
                  {review.comment && (
                    <p className="mt-2 whitespace-pre-line text-sm text-muted-foreground">
                      {review.comment}
                    </p>
                  )}
                  <p className="mt-1.5 text-xs text-muted-foreground">
                    {formatDate(review.createdAt)}
                  </p>
                </li>
              ))}
            </ul>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
