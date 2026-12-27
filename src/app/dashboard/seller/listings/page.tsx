"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { Eye, Pencil, Plus, Star, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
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
import { formatTaka } from "@/lib/dashboard-types";
import { statusBadgeClass, type SellerListing } from "@/lib/seller-types";

const STATUS_FILTERS = ["all", "pending", "approved", "rejected", "sold"];

/**
 * Seller listings manager: filter by moderation status, open a listing,
 * jump to the dedicated create/edit pages, or delete a listing.
 */
export default function MyListingsPage() {
  const [listings, setListings] = useState<SellerListing[]>([]);
  const [filter, setFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState<SellerListing | null>(null);
  const [deletingBusy, setDeletingBusy] = useState(false);

  const load = useCallback(async () => {
    try {
      const query = filter === "all" ? "" : `?status=${filter}`;
      const { data } = await api.get<{ listings: SellerListing[] }>(`/api/listings/mine${query}`);
      setListings(data.listings);
    } catch (err) {
      toast.error("Could not load listings", { description: getErrorMessage(err) });
    } finally {
      setLoading(false);
    }
  }, [filter]);

  useEffect(() => {
    void load();
  }, [load]);

  async function confirmDelete() {
    if (!deleting) return;
    setDeletingBusy(true);
    try {
      await api.delete(`/api/listings/${deleting._id}`);
      toast.success("Listing deleted");
      setDeleting(null);
      await load();
    } catch (err) {
      toast.error("Could not delete listing", { description: getErrorMessage(err) });
    } finally {
      setDeletingBusy(false);
    }
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight">My Listings</h1>
          <p className="mt-1 text-muted-foreground">
            Create, edit and track your products through moderation.
          </p>
        </div>
        <Button asChild className="rounded-full">
          <Link href="/dashboard/seller/listings/create">
            <Plus className="size-4" /> New listing
          </Link>
        </Button>
      </div>

      <div className="no-scrollbar mb-4 flex gap-2 overflow-x-auto pb-1">
        {STATUS_FILTERS.map((f) => (
          <Button
            key={f}
            size="sm"
            variant={filter === f ? "default" : "outline"}
            className="shrink-0 rounded-full capitalize"
            onClick={() => setFilter(f)}
          >
            {f}
          </Button>
        ))}
      </div>

      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-80 animate-pulse rounded-2xl bg-muted" />
          ))}
        </div>
      ) : listings.length === 0 ? (
        <Card className="rounded-2xl border-dashed">
          <CardContent className="flex flex-col items-center py-14 text-center">
            <p className="text-sm text-muted-foreground">
              No {filter === "all" ? "" : filter} listings yet.
            </p>
            <Button asChild className="mt-4 rounded-full">
              <Link href="/dashboard/seller/listings/create">
                <Plus className="size-4" /> Create your first listing
              </Link>
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {listings.map((listing) => (
            <Card
              key={listing._id}
              className="group flex flex-col overflow-hidden rounded-2xl transition hover:border-primary/30 hover:shadow-lg hover:shadow-primary/5"
            >
              <div className="relative aspect-[4/3] overflow-hidden bg-muted">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={listing.images[0] || "/next.svg"}
                  alt={listing.title}
                  className="size-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <Badge
                  variant="outline"
                  className={`absolute left-2 top-2 capitalize backdrop-blur ${statusBadgeClass(listing.status)}`}
                >
                  {listing.status}
                </Badge>
                {listing.isFeatured && (
                  <Badge className="absolute right-2 top-2 border-0 bg-saffron text-saffron-foreground">
                    <Star className="mr-0.5 size-3 fill-current" /> Featured
                  </Badge>
                )}
              </div>
              <CardContent className="flex flex-1 flex-col gap-2 p-4">
                <p className="line-clamp-2 font-bold leading-snug">{listing.title}</p>
                <div className="flex items-center justify-between text-sm text-muted-foreground">
                  <span className="font-extrabold text-foreground">
                    {formatTaka(listing.price)}
                  </span>
                  <span className="flex items-center gap-1">
                    <Eye className="size-3.5" /> {listing.views}
                  </span>
                </div>
                <div className="mt-auto flex gap-2 pt-3">
                  <Button asChild size="sm" variant="outline" className="flex-1 rounded-full">
                    <Link href={`/dashboard/seller/listings/${listing._id}/edit`}>
                      <Pencil className="size-3.5" /> Edit
                    </Link>
                  </Button>
                  <Button asChild size="sm" variant="ghost" className="rounded-full">
                    <Link href={`/listings/${listing._id}`}>View</Link>
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    className="rounded-full text-destructive hover:text-destructive"
                    aria-label={`Delete ${listing.title}`}
                    onClick={() => setDeleting(listing)}
                  >
                    <Trash2 className="size-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <Dialog open={!!deleting} onOpenChange={(open) => !open && setDeleting(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete this listing?</DialogTitle>
            <DialogDescription>
              “{deleting?.title}” will be removed from the marketplace. Existing order history
              stays intact.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleting(null)}>
              Keep listing
            </Button>
            <Button
              variant="destructive"
              onClick={() => void confirmDelete()}
              disabled={deletingBusy}
            >
              {deletingBusy ? "Deleting…" : "Delete listing"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
