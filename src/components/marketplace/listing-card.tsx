import Link from "next/link";
import { Eye, MapPin, Star } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { formatTaka } from "@/lib/dashboard-types";
import {
  categoryName,
  conditionLabel,
  sellerOf,
  type PublicListing,
} from "@/lib/marketplace-types";

/**
 * Marketplace product card used on the home page, browse grid and
 * category views. Whole card links to the listing detail page.
 */
export default function ListingCard({ listing }: { listing: PublicListing }) {
  const seller = sellerOf(listing.sellerId);

  return (
    <Card className="flex h-full flex-col overflow-hidden p-0 transition-shadow hover:shadow-md">
      <Link href={`/listings/${listing._id}`} className="flex h-full flex-col">
        <div className="relative aspect-[4/3] overflow-hidden bg-muted">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={listing.images[0] || "/next.svg"}
            alt={listing.title}
            className="size-full object-cover transition-transform duration-300 hover:scale-105"
          />
          <div className="absolute left-2 top-2 flex gap-1.5">
            {listing.isFeatured && (
              <Badge className="bg-primary">
                <Star className="mr-0.5 size-3" /> Featured
              </Badge>
            )}
            <Badge variant="secondary">{conditionLabel(listing.condition)}</Badge>
          </div>
          {listing.status === "sold" && (
            <Badge className="absolute right-2 top-2 bg-foreground text-background">Sold</Badge>
          )}
        </div>

        <CardContent className="flex flex-1 flex-col gap-2 p-4">
          <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
            {categoryName(listing.categoryId)}
          </p>
          <h3 className="line-clamp-2 font-semibold leading-snug">{listing.title}</h3>
          <p className="text-lg font-bold tracking-tight">{formatTaka(listing.price)}</p>

          <div className="mt-auto flex flex-wrap items-center gap-x-3 gap-y-1 pt-2 text-xs text-muted-foreground">
            <span className="flex items-center gap-1">
              <MapPin className="size-3.5" /> {listing.location}
            </span>
            <span className="flex items-center gap-1">
              <Eye className="size-3.5" /> {listing.views}
            </span>
          </div>
          {seller && (
            <p className="truncate text-xs text-muted-foreground">
              {seller.businessName ? `${seller.businessName} · ${seller.name}` : seller.name}
            </p>
          )}
        </CardContent>
      </Link>
    </Card>
  );
}
