"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { ArrowUpRight, Eye, Heart, ImageOff, MapPin, Star } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import api, { getErrorMessage } from "@/lib/api";
import { formatTaka } from "@/lib/dashboard-types";
import {
  categoryName,
  conditionLabel,
  sellerOf,
  type PublicListing,
} from "@/lib/marketplace-types";
import { cn } from "@/lib/utils";
import { useAuth } from "@/providers/auth-provider";

/**
 * Marketplace product card: image, condition, title, short description,
 * price, location, seller and a "View Details" action. Signed-in users can
 * save/unsave the listing with the heart button (wishlist).
 */
export default function ListingCard({
  listing,
  onWishlistChange,
}: {
  listing: PublicListing;
  /** Optional hook so a parent list (e.g. Wishlist page) can react to toggles. */
  onWishlistChange?: (listingId: string, wishlisted: boolean) => void;
}) {
  const router = useRouter();
  const { user, loading } = useAuth();
  const seller = sellerOf(listing.sellerId);
  const cover = listing.images?.[0] ?? "";
  const [wishlisted, setWishlisted] = useState(false);
  const [busy, setBusy] = useState(false);
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setWishlisted(Boolean(user?.wishlist?.includes(listing._id)));
  }, [user, listing._id]);

  // Give a newly rendered listing its own chance to load its photo.
  useEffect(() => {
    setImgFailed(false);
  }, [cover]);

  async function toggleWishlist(event: React.MouseEvent<HTMLButtonElement>) {
    event.preventDefault();
    event.stopPropagation();
    if (loading || busy) return;
    if (!user) {
      router.push(`/login?next=${encodeURIComponent(`/listings/${listing._id}`)}`);
      return;
    }
    setBusy(true);
    try {
      const { data } = await api.post<{ wishlisted: boolean }>(
        `/api/users/me/wishlist/${listing._id}`,
      );
      setWishlisted(data.wishlisted);
      toast.success(data.wishlisted ? "Saved to your wishlist" : "Removed from your wishlist");
      onWishlistChange?.(listing._id, data.wishlisted);
    } catch (err) {
      toast.error("Could not update wishlist", { description: getErrorMessage(err) });
    } finally {
      setBusy(false);
    }
  }

  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-border/80 bg-card shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-primary/30 hover:shadow-xl hover:shadow-primary/10">
      <div className="relative aspect-[4/3] overflow-hidden bg-muted">
        <Link href={`/listings/${listing._id}`} aria-label={listing.title} className="block size-full">
          {cover && !imgFailed ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={cover}
              alt={listing.title}
              onError={() => setImgFailed(true)}
              className="size-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
          ) : (
            <span
              aria-hidden
              className="flex size-full flex-col items-center justify-center gap-2 bg-[radial-gradient(circle_at_30%_20%,color-mix(in_oklab,var(--primary)_18%,transparent),transparent_60%)] text-muted-foreground"
            >
              <ImageOff className="size-7 opacity-60" />
              <span className="text-xs font-medium">No photo yet</span>
            </span>
          )}
        </Link>

        <div className="pointer-events-none absolute left-3 top-3 flex flex-wrap gap-1.5">
          {listing.isFeatured && (
            <Badge className="border-0 bg-saffron text-saffron-foreground shadow-sm">
              <Star className="mr-0.5 size-3 fill-current" /> Featured
            </Badge>
          )}
          <Badge variant="secondary" className="bg-background/90 shadow-sm backdrop-blur">
            {conditionLabel(listing.condition)}
          </Badge>
        </div>

        <button
          type="button"
          onClick={(event) => void toggleWishlist(event)}
          disabled={busy}
          aria-label={wishlisted ? "Remove from wishlist" : "Save to wishlist"}
          aria-pressed={wishlisted}
          className={cn(
            "absolute right-3 top-3 flex size-9 items-center justify-center rounded-full border border-border/60 bg-background/90 shadow-sm backdrop-blur transition hover:scale-105 disabled:opacity-60",
            wishlisted ? "text-rose-500" : "text-muted-foreground hover:text-rose-500",
          )}
        >
          <Heart className={cn("size-4", wishlisted && "fill-current")} />
        </button>

        {listing.status === "sold" && (
          <span className="absolute bottom-3 left-3 rounded-full bg-foreground/90 px-3 py-1 text-xs font-semibold text-background">
            Sold
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col p-4">
        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-primary">
          {categoryName(listing.categoryId)}
        </p>
        {/* Fixed two-line slots keep price, location and the button aligned
            across every card in a row, even when a title or description is short. */}
        <Link href={`/listings/${listing._id}`} className="mt-1">
          <h3 className="line-clamp-2 min-h-[2.75rem] font-bold leading-snug transition-colors group-hover:text-primary">
            {listing.title}
          </h3>
        </Link>
        <p className="mt-1.5 line-clamp-2 min-h-[2.85rem] text-sm leading-relaxed text-muted-foreground">
          {listing.description}
        </p>

        <div className="mt-3 flex items-baseline justify-between gap-2">
          <p className="text-xl font-extrabold tracking-tight text-foreground">
            {formatTaka(listing.price)}
          </p>
          <span className="flex items-center gap-1 text-xs text-muted-foreground">
            <Eye className="size-3.5" /> {listing.views}
          </span>
        </div>

        <div className="mt-2 flex items-center gap-1.5 text-xs text-muted-foreground">
          <MapPin className="size-3.5 shrink-0 text-primary" />
          <span className="truncate">
            {listing.location}
            {seller ? ` · ${seller.businessName || seller.name}` : ""}
          </span>
        </div>

        <div className="mt-auto pt-4">
          <Button asChild variant="secondary" className="h-10 w-full rounded-xl transition group-hover:bg-primary group-hover:text-primary-foreground">
            <Link href={`/listings/${listing._id}`}>
              View Details <ArrowUpRight className="size-4" />
            </Link>
          </Button>
        </div>
      </div>
    </article>
  );
}
