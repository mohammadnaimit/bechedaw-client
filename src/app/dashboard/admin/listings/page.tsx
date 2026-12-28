"use client";

import { useCallback, useEffect, useState } from "react";
import { Check, Eye, MapPin, Search, Star, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import { OrderStatusBadge } from "@/components/dashboard/status-badge";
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
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import api, { getErrorMessage } from "@/lib/api";
import { formatDate, formatTaka } from "@/lib/dashboard-types";
import type { SellerListing } from "@/lib/seller-types";

const FILTERS = ["pending", "approved", "rejected", "sold", "all"];

const SORT_OPTIONS = [
  { value: "newest", label: "Newest first" },
  { value: "price_asc", label: "Price: low to high" },
  { value: "price_desc", label: "Price: high to low" },
  { value: "popular", label: "Most viewed" },
];

/**
 * Admin listing moderation queue: search, filter by status and sort, inspect
 * the full listing, then approve, reject (with a reason), feature/unfeature or
 * permanently remove it.
 */
export default function ModerationPage() {
  const [listings, setListings] = useState<SellerListing[]>([]);
  const [filter, setFilter] = useState("pending");
  const [q, setQ] = useState("");
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("newest");
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState("");
  const [viewing, setViewing] = useState<SellerListing | null>(null);
  const [rejecting, setRejecting] = useState<SellerListing | null>(null);
  const [reason, setReason] = useState("");
  const [removing, setRemoving] = useState<SellerListing | null>(null);
  const [removingBusy, setRemovingBusy] = useState(false);

  // Debounce the free-text search box.
  useEffect(() => {
    const timer = setTimeout(() => setSearch(q.trim()), 350);
    return () => clearTimeout(timer);
  }, [q]);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ status: filter, limit: "50", sort });
      if (search) params.set("q", search);
      const { data } = await api.get<{ listings: SellerListing[] }>(
        `/api/listings?${params.toString()}`,
      );
      setListings(data.listings);
    } catch (err) {
      toast.error("Could not load listings", { description: getErrorMessage(err) });
    } finally {
      setLoading(false);
    }
  }, [filter, search, sort]);

  useEffect(() => {
    void load();
  }, [load]);

  async function moderate(
    listing: SellerListing,
    payload: { status?: "approved" | "rejected"; isFeatured?: boolean; reason?: string },
  ) {
    setBusyId(listing._id);
    try {
      await api.patch(`/api/listings/${listing._id}/moderate`, payload);
      toast.success(
        payload.status === "approved"
          ? "Listing approved — seller notified"
          : payload.status === "rejected"
            ? "Listing rejected — seller notified"
            : payload.isFeatured
              ? "Listing featured"
              : "Listing unfeatured",
      );
      setRejecting(null);
      setReason("");
      setViewing(null);
      await load();
    } catch (err) {
      toast.error("Moderation failed", { description: getErrorMessage(err) });
    } finally {
      setBusyId("");
    }
  }

  async function removeListing() {
    if (!removing) return;
    setRemovingBusy(true);
    try {
      await api.delete(`/api/listings/${removing._id}`);
      toast.success("Listing removed", {
        description: "It no longer appears in the marketplace. Order history is kept.",
      });
      if (viewing?._id === removing._id) setViewing(null);
      setRemoving(null);
      await load();
    } catch (err) {
      toast.error("Could not remove listing", { description: getErrorMessage(err) });
    } finally {
      setRemovingBusy(false);
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <div className="relative min-w-56 flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search listing title or description…"
            className="rounded-full pl-9"
            aria-label="Search listings"
          />
        </div>
        {FILTERS.map((f) => (
          <Button
            key={f}
            size="sm"
            variant={filter === f ? "default" : "outline"}
            className="rounded-full capitalize"
            onClick={() => setFilter(f)}
          >
            {f}
          </Button>
        ))}
        <Select value={sort} onValueChange={setSort}>
          <SelectTrigger className="w-44 rounded-full" aria-label="Sort listings">
            <SelectValue placeholder="Sort" />
          </SelectTrigger>
          <SelectContent>
            {SORT_OPTIONS.map((option) => (
              <SelectItem key={option.value} value={option.value}>
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {loading ? (
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-28 animate-pulse rounded-2xl bg-muted" />
          ))}
        </div>
      ) : listings.length === 0 ? (
        <Card className="rounded-2xl border-dashed">
          <CardContent className="py-12 text-center text-sm text-muted-foreground">
            {search
              ? `No ${filter === "all" ? "" : `${filter} `}listings match “${search}”.`
              : `Nothing in the ${filter === "all" ? "" : `${filter} `}queue right now.`}
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {listings.map((listing) => (
            <Card key={listing._id} className="rounded-2xl transition hover:border-primary/30 hover:shadow-md">
              <CardContent className="flex flex-wrap gap-4 p-4">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={listing.images[0] || "/next.svg"}
                  alt=""
                  className="size-20 shrink-0 rounded-xl object-cover"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-semibold">{listing.title}</p>
                    <OrderStatusBadge status={listing.status} />
                    {listing.isFeatured && (
                      <Badge className="border-0 bg-saffron text-saffron-foreground">
                        <Star className="mr-0.5 size-3 fill-current" /> Featured
                      </Badge>
                    )}
                  </div>
                  <p className="mt-0.5 line-clamp-1 text-sm text-muted-foreground">
                    {listing.description}
                  </p>
                  <p className="mt-1 flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
                    <span className="font-semibold text-foreground">
                      {formatTaka(listing.price)}
                    </span>
                    <span>{listing.condition}</span>
                    <span className="flex items-center gap-1">
                      <MapPin className="size-3" /> {listing.location}
                    </span>
                    <span>
                      {typeof listing.categoryId === "object" ? listing.categoryId.name : ""}
                    </span>
                    <span>{formatDate(listing.createdAt)}</span>
                  </p>
                </div>

                <div className="flex flex-wrap items-start gap-2">
                  <Button size="sm" variant="secondary" className="rounded-full" onClick={() => setViewing(listing)}>
                    <Eye className="size-4" /> View
                  </Button>
                  {listing.status !== "approved" && listing.status !== "sold" && (
                    <Button
                      size="sm"
                      className="rounded-full"
                      onClick={() => void moderate(listing, { status: "approved" })}
                      disabled={busyId === listing._id}
                    >
                      <Check className="size-4" /> Approve
                    </Button>
                  )}
                  {listing.status !== "rejected" && listing.status !== "sold" && (
                    <Button
                      size="sm"
                      variant="outline"
                      className="rounded-full text-destructive hover:text-destructive"
                      onClick={() => {
                        setReason("");
                        setRejecting(listing);
                      }}
                      disabled={busyId === listing._id}
                    >
                      <X className="size-4" /> Reject
                    </Button>
                  )}
                  {(listing.status === "approved" || listing.status === "sold") && (
                    <Button
                      size="sm"
                      variant="outline"
                      className="rounded-full"
                      onClick={() =>
                        void moderate(listing, { isFeatured: !listing.isFeatured })
                      }
                      disabled={busyId === listing._id}
                    >
                      <Star className="size-4" />
                      {listing.isFeatured ? "Unfeature" : "Feature"}
                    </Button>
                  )}
                  <Button
                    size="sm"
                    variant="outline"
                    className="rounded-full text-destructive hover:text-destructive"
                    onClick={() => setRemoving(listing)}
                    disabled={busyId === listing._id}
                    title="Remove inappropriate listing"
                  >
                    <Trash2 className="size-4" /> Remove
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Detail dialog */}
      <Dialog open={!!viewing} onOpenChange={(open) => !open && setViewing(null)}>
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>{viewing?.title}</DialogTitle>
            <DialogDescription>Full listing details for moderation.</DialogDescription>
          </DialogHeader>
          {viewing && (
            <div className="space-y-4">
              <div className="grid gap-2 sm:grid-cols-3">
                {viewing.images.map((src, i) => (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    key={i}
                    src={src}
                    alt=""
                    className="aspect-video w-full rounded-md object-cover"
                  />
                ))}
              </div>
              <p className="whitespace-pre-wrap text-sm">{viewing.description}</p>
              <dl className="grid grid-cols-1 gap-2 text-sm sm:grid-cols-2">
                <div>
                  <dt className="text-muted-foreground">Price</dt>
                  <dd className="font-semibold">{formatTaka(viewing.price)}</dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">Condition</dt>
                  <dd>{viewing.condition}</dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">Location</dt>
                  <dd>{viewing.location}</dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">Views</dt>
                  <dd>{viewing.views}</dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">Seller</dt>
                  <dd>
                    {typeof viewing.sellerId === "object" && viewing.sellerId
                      ? viewing.sellerId.businessName || viewing.sellerId.name
                      : "—"}
                  </dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">Submitted</dt>
                  <dd>{formatDate(viewing.createdAt)}</dd>
                </div>
              </dl>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Reject dialog */}
      <Dialog open={!!rejecting} onOpenChange={(open) => !open && setRejecting(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Reject listing</DialogTitle>
            <DialogDescription>
              The seller will be notified. Tell them what needs fixing.
            </DialogDescription>
          </DialogHeader>
          <Textarea
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            rows={4}
            maxLength={500}
            placeholder="e.g. Photos are unclear, or the description is incomplete."
          />
          <DialogFooter>
            <Button variant="outline" onClick={() => setRejecting(null)}>
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={() =>
                rejecting &&
                void moderate(rejecting, { status: "rejected", reason: reason.trim() })
              }
              disabled={!!rejecting && busyId === rejecting._id}
            >
              Reject listing
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Remove (permanent delete) dialog */}
      <Dialog open={!!removing} onOpenChange={(open) => !open && setRemoving(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Remove this listing?</DialogTitle>
            <DialogDescription>
              “{removing?.title}” will be permanently deleted from Bechedaw.com and the seller
              will lose it from their dashboard. Existing orders keep their own copy of the item
              details, so order and payment history is not affected.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setRemoving(null)}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={() => void removeListing()} disabled={removingBusy}>
              {removingBusy ? "Removing…" : "Remove listing"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
