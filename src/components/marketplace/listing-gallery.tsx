"use client";

import { useState } from "react";
import { ImageOff, Star } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

/**
 * Listing detail image gallery: large active photo, featured/sold badges
 * and a thumbnail strip when the seller uploaded more than one image.
 */
export default function ListingGallery({
  images,
  title,
  status,
  isFeatured,
}: {
  images: string[];
  title: string;
  status: string;
  isFeatured: boolean;
}) {
  const photos = images.filter(Boolean);
  const [selected, setSelected] = useState(0);
  const index = Math.min(selected, Math.max(0, photos.length - 1));
  const active = photos[index];

  return (
    <div className="space-y-3">
      <div className="relative aspect-[4/3] overflow-hidden rounded-xl border bg-muted">
        {active ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={active} alt={title} className="size-full object-cover" />
        ) : (
          <div className="flex size-full flex-col items-center justify-center gap-2 text-muted-foreground">
            <ImageOff className="size-10" />
            <span className="text-sm">No image available</span>
          </div>
        )}

        <div className="absolute left-3 top-3 flex gap-1.5">
          {isFeatured && (
            <Badge className="bg-primary">
              <Star className="mr-0.5 size-3" /> Featured
            </Badge>
          )}
          {status === "sold" && (
            <Badge className="bg-foreground text-background">Sold</Badge>
          )}
        </div>

        {photos.length > 1 && (
          <span className="absolute bottom-3 right-3 rounded-full bg-black/65 px-2.5 py-1 text-xs font-medium text-white">
            {index + 1} / {photos.length}
          </span>
        )}
      </div>

      {photos.length > 1 && (
        <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
          {photos.slice(0, 6).map((src, i) => (
            <button
              key={`${src}-${i}`}
              type="button"
              onClick={() => setSelected(i)}
              aria-label={`Show photo ${i + 1} of ${photos.length}`}
              aria-current={i === index}
              className={cn(
                "aspect-square overflow-hidden rounded-lg border-2 bg-muted transition-opacity focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                i === index
                  ? "border-primary"
                  : "border-transparent opacity-70 hover:opacity-100",
              )}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={src} alt="" className="size-full object-cover" />
            </button>
          ))}
          {photos.length > 6 && (
            <button
              type="button"
              onClick={() => setSelected(6)}
              aria-label={`Show photo 7 of ${photos.length}`}
              className="flex aspect-square items-center justify-center rounded-lg border-2 border-transparent bg-muted text-xs font-semibold text-muted-foreground transition hover:opacity-100"
            >
              +{photos.length - 6}
            </button>
          )}
        </div>
      )}
    </div>
  );
}
