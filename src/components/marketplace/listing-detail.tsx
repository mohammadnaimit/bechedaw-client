"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  CalendarDays,
  ChevronRight,
  Eye,
  FolderTree,
  MapPin,
  MessageCircle,
  PackageSearch,
  RefreshCw,
  Tag,
} from "lucide-react";
import ChatDialog from "@/components/chat/chat-dialog";
import BuyNowDialog from "@/components/marketplace/buy-now-dialog";
import ListingGallery from "@/components/marketplace/listing-gallery";
import ListingSellerCard from "@/components/marketplace/listing-seller-card";
import WishlistButton from "@/components/marketplace/wishlist-button";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import api, { getErrorMessage } from "@/lib/api";
import { formatDate, formatTaka } from "@/lib/dashboard-types";
import {
  categoryIdOf,
  categoryName,
  conditionLabel,
  sellerDetailOf,
  sellerIdOf,
  type ListingDetailData,
  type SellerReviewsResponse,
} from "@/lib/marketplace-types";
import { useAuth } from "@/providers/auth-provider";

const BUY_STEPS = [
  "Pay securely through Stripe Checkout.",
  "The verified seller ships the item to your address.",
  "Confirm delivery, then leave a review for the seller.",
];

/**
 * Listing detail page body: loads GET /api/listings/:id, the seller's
 * public review summary and wires the Buy Now → Stripe Checkout flow.
 */
export default function ListingDetail({ listingId }: { listingId: string }) {
  const [listing, setListing] = useState<ListingDetailData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [tick, setTick] = useState(0);

  const [reviews, setReviews] = useState<SellerReviewsResponse | null>(null);
  const [reviewsLoading, setReviewsLoading] = useState(false);

  const [chatOpen, setChatOpen] = useState(false);
  const { user } = useAuth();

  // Load the listing (and increment its view counter server-side).
  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");
    void (async () => {
      try {
        const { data } = await api.get<{ listing: ListingDetailData }>(
          `/api/listings/${listingId}`,
        );
        if (active) setListing(data.listing);
      } catch (err) {
        if (active) {
          setListing(null);
          setError(getErrorMessage(err));
        }
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [listingId, tick]);

  const seller = listing ? sellerDetailOf(listing.sellerId) : null;
  const sellerId = listing ? sellerIdOf(listing) : "";

  // Load the seller's rating summary + most recent reviews.
  useEffect(() => {
    if (!sellerId) return;
    let active = true;
    setReviews(null);
    setReviewsLoading(true);
    void (async () => {
      try {
        const { data } = await api.get<SellerReviewsResponse>(
          `/api/reviews/seller/${sellerId}?limit=3`,
        );
        if (active) setReviews(data);
      } catch {
        /* the seller card falls back to "no reviews yet" */
      } finally {
        if (active) setReviewsLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [sellerId]);

  if (loading) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-8">
        <div className="mb-6 h-4 w-64 animate-pulse rounded bg-muted" />
        <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
          <div className="lg:col-start-1 lg:row-start-1">
            <div className="aspect-[4/3] animate-pulse rounded-xl bg-muted" />
          </div>
          <div className="space-y-6 lg:col-span-1 lg:col-start-2 lg:row-span-2 lg:row-start-1">
            <div className="h-96 animate-pulse rounded-xl bg-muted" />
            <div className="h-64 animate-pulse rounded-xl bg-muted" />
          </div>
          <div className="lg:col-start-1 lg:row-start-2">
            <div className="h-48 animate-pulse rounded-xl bg-muted" />
          </div>
        </div>
      </div>
    );
  }

  if (error || !listing) {
    const notFound = /not found/i.test(error);
    return (
      <div className="mx-auto flex max-w-lg flex-col items-center px-4 py-24 text-center">
        <div className="flex size-16 items-center justify-center rounded-full bg-muted">
          <PackageSearch className="size-8 text-muted-foreground" />
        </div>
        <h1 className="mt-4 text-2xl font-bold">
          {notFound ? "Listing not found" : "Could not load this listing"}
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          {error || "This listing may have been removed."}
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          {!notFound && (
            <Button variant="outline" onClick={() => setTick((t) => t + 1)}>
              <RefreshCw className="mr-1 size-4" /> Try again
            </Button>
          )}
          <Button asChild>
            <Link href="/listings">Browse listings</Link>
          </Button>
        </div>
      </div>
    );
  }

  const categoryLabel = categoryName(listing.categoryId);
  const categoryId = categoryIdOf(listing.categoryId);
  const postedDate = formatDate(listing.createdAt);

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      {/* Breadcrumb */}
      <nav
        aria-label="Breadcrumb"
        className="mb-5 flex flex-wrap items-center gap-1.5 text-sm text-muted-foreground"
      >
        <Link href="/" className="hover:text-foreground">
          Home
        </Link>
        <ChevronRight className="size-4" />
        <Link href="/listings" className="hover:text-foreground">
          Listings
        </Link>
        {categoryLabel && (
          <>
            <ChevronRight className="size-4" />
            <Link href={`/listings?categoryId=${categoryId}`} className="hover:text-foreground">
              {categoryLabel}
            </Link>
          </>
        )}
        <ChevronRight className="size-4" />
        <span className="line-clamp-1 max-w-[220px] text-foreground">{listing.title}</span>
      </nav>

      {/*
        Desktop: gallery (col 1 row 1) + description (col 1 row 2), with the
        purchase panel + seller card in column 2 spanning both rows.
        Mobile: gallery → purchase + seller → description.
      */}
      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
        <div className="lg:col-start-1 lg:row-start-1">
          <ListingGallery
            images={listing.images}
            title={listing.title}
            status={listing.status}
            isFeatured={listing.isFeatured}
          />
        </div>

        <aside className="space-y-6 lg:col-start-2 lg:row-span-2 lg:row-start-1">
          {/* Purchase card */}
          <Card>
            <CardContent className="space-y-5">
              <div className="flex flex-wrap items-center gap-1.5">
                {categoryLabel && (
                  <Badge variant="outline">
                    <FolderTree className="mr-1 size-3" /> {categoryLabel}
                  </Badge>
                )}
                <Badge variant="secondary">
                  <Tag className="mr-1 size-3" /> {conditionLabel(listing.condition)}
                </Badge>
                {listing.isFeatured && <Badge className="bg-primary">Featured</Badge>}
              </div>

              <div>
                <h1 className="text-2xl font-bold leading-tight tracking-tight">
                  {listing.title}
                </h1>
                <p className="mt-3 text-3xl font-bold tracking-tight">
                  {formatTaka(listing.price)}
                </p>
              </div>

              <dl className="space-y-2 text-sm text-muted-foreground">
                <div className="flex items-center gap-2">
                  <MapPin className="size-4 shrink-0" />
                  <dt className="sr-only">Location</dt>
                  <dd>{listing.location}</dd>
                </div>
                <div className="flex items-center gap-2">
                  <CalendarDays className="size-4 shrink-0" />
                  <dt className="sr-only">Listed on</dt>
                  <dd>Listed {postedDate}</dd>
                </div>
                <div className="flex items-center gap-2">
                  <Eye className="size-4 shrink-0" />
                  <dt className="sr-only">Views</dt>
                  <dd>
                    {listing.views} view{listing.views === 1 ? "" : "s"}
                  </dd>
                </div>
              </dl>

              {listing.status === "sold" && (
                <p className="rounded-lg border bg-muted/50 px-3 py-2 text-sm text-muted-foreground">
                  This item has been sold. Browse other listings from this category or the full
                  marketplace.
                </p>
              )}

              <div className="space-y-2.5">
                <BuyNowDialog listing={listing} />
                <WishlistButton listingId={listing._id} />
                {user && sellerId && user.id !== sellerId && (
                  <Button
                    variant="outline"
                    className="w-full"
                    onClick={() => setChatOpen(true)}
                  >
                    <MessageCircle className="mr-2 size-4" /> Chat with seller
                  </Button>
                )}
              </div>

              <div className="space-y-2.5 border-t pt-4">
                <p className="text-sm font-semibold">How buying works</p>
                <ol className="space-y-2 text-sm text-muted-foreground">
                  {BUY_STEPS.map((step, i) => (
                    <li key={step} className="flex gap-2">
                      <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-semibold text-primary">
                        {i + 1}
                      </span>
                      <span>{step}</span>
                    </li>
                  ))}
                </ol>
              </div>
            </CardContent>
          </Card>

          <ListingSellerCard seller={seller} reviews={reviews} loading={reviewsLoading} />
        </aside>

        {/* Description + item details */}
        <div className="space-y-6 lg:col-start-1 lg:row-start-2">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Description</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="whitespace-pre-wrap leading-relaxed text-muted-foreground">
                {listing.description}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Item details</CardTitle>
            </CardHeader>
            <CardContent>
              <dl className="grid gap-x-6 gap-y-3 text-sm sm:grid-cols-2">
                <div>
                  <dt className="text-muted-foreground">Category</dt>
                  <dd className="mt-0.5 font-medium">
                    {categoryLabel ? (
                      <Link
                        href={`/listings?categoryId=${categoryId}`}
                        className="text-primary underline-offset-4 hover:underline"
                      >
                        {categoryLabel}
                      </Link>
                    ) : (
                      "Uncategorised"
                    )}
                  </dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">Condition</dt>
                  <dd className="mt-0.5 font-medium">{conditionLabel(listing.condition)}</dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">Location</dt>
                  <dd className="mt-0.5 font-medium">{listing.location}</dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">Listed on</dt>
                  <dd className="mt-0.5 font-medium">{postedDate}</dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">Views</dt>
                  <dd className="mt-0.5 font-medium">{listing.views}</dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">Status</dt>
                  <dd className="mt-0.5 font-medium capitalize">{listing.status}</dd>
                </div>
              </dl>
            </CardContent>
          </Card>
        </div>
      </div>

      <ChatDialog
        open={chatOpen}
        onOpenChange={setChatOpen}
        listingId={listing._id}
        title={`Chat about "${listing.title}"`}
      />
    </div>
  );
}
