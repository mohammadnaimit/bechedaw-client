"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight, Sparkles } from "lucide-react";
import ListingCard from "@/components/marketplace/listing-card";
import { Button } from "@/components/ui/button";
import api from "@/lib/api";
import type { PublicListing } from "@/lib/marketplace-types";

/**
 * Dynamic home-page section: featured listings chosen by admins
 * (GET /api/listings/featured). Shows a helpful empty state when no
 * listings have been featured yet.
 */
export default function FeaturedListings() {
  const [listings, setListings] = useState<PublicListing[] | null>(null);

  useEffect(() => {
    let active = true;
    void (async () => {
      try {
        const { data } = await api.get<{ listings: PublicListing[] }>(
          "/api/listings/featured?limit=8",
        );
        if (active) setListings(data.listings);
      } catch {
        if (active) setListings([]);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  return (
    <section className="mx-auto max-w-6xl px-4 py-16 sm:py-20">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="mb-1 inline-flex items-center gap-1.5 text-sm font-semibold uppercase tracking-[0.16em] text-primary">
            <Sparkles className="size-4 text-saffron" /> Handpicked by our team
          </p>
          <h2 className="text-3xl font-extrabold sm:text-4xl">
            Featured <span className="font-serif font-normal italic text-primary">listings</span>
          </h2>
          <p className="mt-2 text-muted-foreground">
            Fresh pre-loved finds from verified sellers in your community.
          </p>
        </div>
        <Button asChild variant="outline" className="rounded-full">
          <Link href="/listings">
            Browse all listings <ArrowRight className="ml-1 size-4" />
          </Link>
        </Button>
      </div>

      {listings === null ? (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-96 animate-pulse rounded-2xl bg-muted" />
          ))}
        </div>
      ) : listings.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-primary/25 bg-secondary/30 p-10 text-center">
          <p className="font-semibold">No featured listings yet</p>
          <p className="mt-1 text-sm text-muted-foreground">
            New listings appear here as soon as an admin features them.
          </p>
          <Button asChild className="mt-4 rounded-full">
            <Link href="/listings">Browse the marketplace</Link>
          </Button>
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {listings.map((listing) => (
            <ListingCard key={listing._id} listing={listing} />
          ))}
        </div>
      )}
    </section>
  );
}
