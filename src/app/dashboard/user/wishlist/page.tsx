"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { Heart } from "lucide-react";
import { toast } from "sonner";
import ListingCard from "@/components/marketplace/listing-card";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import api, { getErrorMessage } from "@/lib/api";
import type { PublicListing } from "@/lib/marketplace-types";

/**
 * Wishlist: listings the buyer saved for later (GET /api/users/me/wishlist).
 * Removing a listing with the heart on a card also drops it from this grid.
 */
export default function WishlistPage() {
  const [listings, setListings] = useState<PublicListing[] | null>(null);

  const load = useCallback(async () => {
    try {
      const { data } = await api.get<{ wishlist: PublicListing[] }>("/api/users/me/wishlist");
      setListings(data.wishlist);
    } catch (err) {
      toast.error("Could not load your wishlist", { description: getErrorMessage(err) });
      setListings([]);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  function onWishlistChange(listingId: string, wishlisted: boolean) {
    if (!wishlisted) {
      setListings((current) => (current ? current.filter((l) => l._id !== listingId) : current));
    }
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <div className="mb-6">
        <h1 className="text-2xl font-extrabold tracking-tight">My Wishlist</h1>
        <p className="mt-1 text-muted-foreground">
          Listings you saved for later — tap the heart to remove one.
        </p>
      </div>

      {listings === null ? (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-96 animate-pulse rounded-2xl bg-muted" />
          ))}
        </div>
      ) : listings.length === 0 ? (
        <Card className="rounded-2xl border-dashed">
          <CardContent className="flex flex-col items-center py-16 text-center">
            <span className="flex size-14 items-center justify-center rounded-2xl bg-rose-500/10 text-rose-500">
              <Heart className="size-7" />
            </span>
            <p className="mt-4 font-semibold">Your wishlist is empty</p>
            <p className="mt-1 max-w-sm text-sm text-muted-foreground">
              Tap the heart on any listing to save it here and come back to it later.
            </p>
            <Button asChild className="mt-5 rounded-full">
              <Link href="/listings">Explore listings</Link>
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {listings.map((listing) => (
            <ListingCard key={listing._id} listing={listing} onWishlistChange={onWishlistChange} />
          ))}
        </div>
      )}
    </div>
  );
}
