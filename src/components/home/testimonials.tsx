"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Quote, Star } from "lucide-react";
import Reveal from "@/components/motion/reveal";
import { Button } from "@/components/ui/button";
import api from "@/lib/api";
import { formatDate } from "@/lib/dashboard-types";

interface FeaturedReview {
  _id: string;
  rating: number;
  comment: string;
  createdAt: string;
  reviewerId?: { name: string; image?: string; address?: string } | string;
  listingId?: { title: string } | string;
}

function initials(name: string) {
  return name
    .split(" ")
    .map((part) => part[0])
    .filter(Boolean)
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

/**
 * Community testimonials pulled live from GET /api/reviews/featured.
 * Shows real 4–5 star reviews written by buyers after delivered orders.
 */
export default function Testimonials() {
  const [reviews, setReviews] = useState<FeaturedReview[] | null>(null);

  useEffect(() => {
    let active = true;
    void (async () => {
      try {
        const { data } = await api.get<{ reviews: FeaturedReview[] }>("/api/reviews/featured");
        if (active) setReviews(data.reviews);
      } catch {
        if (active) setReviews([]);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  return (
    <section className="mx-auto max-w-6xl px-4 py-16 sm:py-20">
      <Reveal className="mx-auto max-w-2xl text-center">
        <p className="text-sm font-semibold uppercase tracking-[0.18em] text-primary">
          Community voices
        </p>
        <h2 className="mt-2 text-3xl font-extrabold sm:text-4xl">
          Loved by <span className="font-serif font-normal italic text-primary">real buyers</span>
        </h2>
        <p className="mt-3 text-muted-foreground">
          Every review below comes from a buyer with a delivered order — no bots, no fake stars.
        </p>
      </Reveal>

      {reviews === null ? (
        <div className="mt-12 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="h-52 animate-pulse rounded-2xl bg-muted" />
          ))}
        </div>
      ) : reviews.length === 0 ? (
        <Reveal className="mt-10 rounded-2xl border border-dashed border-primary/25 bg-secondary/30 p-10 text-center">
          <div className="mx-auto flex size-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
            <Star className="size-6" />
          </div>
          <p className="mt-4 font-semibold">Be the first to share your experience</p>
          <p className="mx-auto mt-1 max-w-md text-sm text-muted-foreground">
            Bought something you love? Confirm delivery and leave a review — the best ones
            appear right here on the home page.
          </p>
          <Button asChild className="mt-5 rounded-full">
            <Link href="/listings">Find something you love</Link>
          </Button>
        </Reveal>
      ) : (
        <div className="mt-12 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {reviews.map((review, index) => {
            const reviewer =
              typeof review.reviewerId === "object" && review.reviewerId
                ? review.reviewerId
                : null;
            const listing =
              typeof review.listingId === "object" && review.listingId
                ? review.listingId
                : null;
            const name = reviewer?.name ?? "Verified buyer";

            return (
              <Reveal key={review._id} delay={index * 0.07}>
                <figure className="relative flex h-full flex-col rounded-2xl border border-border/80 bg-card p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-lg hover:shadow-primary/5">
                  <Quote
                    aria-hidden
                    className="absolute right-5 top-5 size-8 text-primary/10"
                  />
                  <div className="flex items-center gap-0.5" aria-label={`${review.rating} out of 5 stars`}>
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
                  </div>
                  <blockquote className="mt-4 flex-1 text-sm leading-relaxed text-foreground/90">
                    “{review.comment}”
                  </blockquote>
                  <figcaption className="mt-6 flex items-center gap-3 border-t border-border/70 pt-4">
                    {reviewer?.image ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={reviewer.image}
                        alt={name}
                        className="size-10 rounded-full object-cover"
                      />
                    ) : (
                      <span className="flex size-10 items-center justify-center rounded-full bg-primary/10 text-xs font-bold text-primary">
                        {initials(name)}
                      </span>
                    )}
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold">{name}</p>
                      <p className="truncate text-xs text-muted-foreground">
                        {listing ? `Bought “${listing.title}”` : "Verified purchase"}
                        {reviewer?.address ? ` · ${reviewer.address}` : ""}
                      </p>
                    </div>
                    <span className="shrink-0 text-[11px] text-muted-foreground">
                      {formatDate(review.createdAt)}
                    </span>
                  </figcaption>
                </figure>
              </Reveal>
            );
          })}
        </div>
      )}
    </section>
  );
}
