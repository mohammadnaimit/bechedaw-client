"use client";

import { useCallback, useEffect, useState } from "react";
import { Check, Eye, MapPin, Star, X } from "lucide-react";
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
import { Textarea } from "@/components/ui/textarea";
import api, { getErrorMessage } from "@/lib/api";
import { formatDate, formatTaka } from "@/lib/dashboard-types";
import type { SellerListing } from "@/lib/seller-types";

const FILTERS = ["pending", "approved", "rejected", "sold", "all"];

export default function ModerationPage() {
  const [listings, setListings] = useState<SellerListing[]>([]);
  const [filter, setFilter] = useState("pending");
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState("");
  const [viewing, setViewing] = useState<SellerListing | null>(null);
  const [rejecting, setRejecting] = useState<SellerListing | null>(null);
  const [reason, setReason] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get<{ listings: SellerListing[] }>(
        `/api/listings?status=${filter}&limit=50`,
      );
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

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {FILTERS.map((f) => (
          <Button
            key={f}
            size="sm"
            variant={filter === f ? "default" : "outline"}
            onClick={() => setFilter(f)}
          >
            {f}
          </Button>
        ))}
      </div>

      {loading ? (
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-28 animate-pulse rounded-xl bg-muted" />
          ))}
        </div>
      ) : listings.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center text-sm text-muted-foreground">
            Nothing in the {filter === "all" ? "" : filter} queue. 🎉
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {listings.map((listing) => (
            <Card key={listing._id}>
              <CardContent className="flex flex-wrap gap-4 p-4">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={listing.images[0] || "/next.svg"}
                  alt=""
                  className="size-20 shrink-0 rounded-md object-cover"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-medium">{listing.title}</p>
                    <OrderStatusBadge status={listing.status} />
                    {listing.isFeatured && (
                      <Badge className="bg-primary">
                        <Star className="mr-0.5 size-3" /> Featured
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
                  <Button size="sm" variant="outline" onClick={() => setViewing(listing)}>
                    <Eye className="mr-1 size-4" /> View
                  </Button>
                  {listing.status !== "approved" && listing.status !== "sold" && (
                    <Button
                      size="sm"
                      onClick={() => void moderate(listing, { status: "approved" })}
                      disabled={busyId === listing._id}
                    >
                      <Check className="mr-1 size-4" /> Approve
                    </Button>
                  )}
                  {listing.status !== "rejected" && listing.status !== "sold" && (
                    <Button
                      size="sm"
                      variant="outline"
                      className="text-destructive"
                      onClick={() => {
                        setReason("");
                        setRejecting(listing);
                      }}
                      disabled={busyId === listing._id}
                    >
                      <X className="mr-1 size-4" /> Reject
                    </Button>
                  )}
                  {(listing.status === "approved" || listing.status === "sold") && (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() =>
                        void moderate(listing, { isFeatured: !listing.isFeatured })
                      }
                      disabled={busyId === listing._id}
                    >
                      <Star className="mr-1 size-4" />
                      {listing.isFeatured ? "Unfeature" : "Feature"}
                    </Button>
                  )}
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
              <dl className="grid grid-cols-2 gap-2 text-sm">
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
    </div>
  );
}
