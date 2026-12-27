"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Loader2, Lock, ShieldCheck, ShoppingCart } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import api, { getErrorMessage } from "@/lib/api";
import { formatTaka } from "@/lib/dashboard-types";
import { sellerDetailOf, type ListingDetailData } from "@/lib/marketplace-types";
import { useAuth } from "@/providers/auth-provider";

/**
 * Buy Now flow on the listing detail page:
 *   1. visitors are sent to /login?next=/listings/:id
 *   2. signed-in buyers confirm their shipping address
 *   3. POST /api/orders creates the order (amount copied server-side)
 *   4. POST /api/payments/checkout returns a Stripe Checkout URL → redirect
 */
export default function BuyNowDialog({ listing }: { listing: ListingDetailData }) {
  const { user, loading } = useAuth();
  const router = useRouter();

  const [open, setOpen] = useState(false);
  const [address, setAddress] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [savedOrderId, setSavedOrderId] = useState<string | null>(null);

  const seller = sellerDetailOf(listing.sellerId);
  const isOwner = !!user && user.id === seller?._id;
  const purchasable = listing.status === "approved" || listing.status === "active";

  if (!purchasable) {
    return (
      <div className="space-y-2">
        <Button size="lg" className="w-full" disabled>
          {listing.status === "sold" ? "Sold" : "Not available"}
        </Button>
        <p className="text-center text-xs text-muted-foreground">
          {listing.status === "sold"
            ? "This item has already been sold."
            : "This listing is not available for purchase right now."}
        </p>
      </div>
    );
  }

  if (isOwner) {
    return (
      <div className="space-y-2">
        <Button asChild size="lg" variant="outline" className="w-full">
          <Link href="/dashboard/seller/listings">Manage your listing</Link>
        </Button>
        <p className="text-center text-xs text-muted-foreground">
          This is your listing — buyers see the Buy now button here.
        </p>
      </div>
    );
  }

  function handleBuyClick() {
    if (loading) return;
    if (!user) {
      router.push(`/login?next=${encodeURIComponent(`/listings/${listing._id}`)}`);
      return;
    }
    setAddress(user.address ?? "");
    setError("");
    setSavedOrderId(null);
    setOpen(true);
  }

  async function startCheckout() {
    const shippingAddress = address.trim();
    if (shippingAddress.length < 5) {
      setError("Enter your full shipping address (at least 5 characters).");
      return;
    }

    setError("");
    setSubmitting(true);

    // Step 1: create (or reuse the pending) order. The server sets the amount.
    let orderId = savedOrderId;
    if (!orderId) {
      try {
        const { data } = await api.post<{ order: { _id: string } }>("/api/orders", {
          listingId: listing._id,
          shippingAddress,
        });
        orderId = data.order._id;
        setSavedOrderId(orderId);
      } catch (err) {
        setError(getErrorMessage(err));
        setSubmitting(false);
        return;
      }
    }

    // Step 2: ask the API for a Stripe Checkout session and redirect.
    try {
      const { data } = await api.post<{ url?: string }>("/api/payments/checkout", { orderId });
      if (!data.url) throw new Error("Stripe did not return a checkout link.");
      window.location.href = data.url; // Stripe hosted checkout page
    } catch (err) {
      setError(
        `Your order was saved, but Stripe Checkout could not start. ${getErrorMessage(err)}`,
      );
      setSubmitting(false);
    }
  }

  return (
    <>
      <div className="space-y-2">
        <Button size="lg" className="w-full" onClick={handleBuyClick} disabled={loading}>
          {loading ? (
            <>
              <Loader2 className="mr-1 size-4 animate-spin" /> Checking account…
            </>
          ) : (
            <>
              <ShoppingCart className="mr-1 size-4" /> Buy now
            </>
          )}
        </Button>
        <p className="flex items-center justify-center gap-1.5 text-center text-xs text-muted-foreground">
          <ShieldCheck className="size-3.5" /> Secure Stripe Checkout — you are only charged once.
        </p>
      </div>

      <Dialog
        open={open}
        onOpenChange={(next) => {
          if (submitting) return; // keep the dialog open while redirecting
          setOpen(next);
          if (!next) setError("");
        }}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Confirm your order</DialogTitle>
            <DialogDescription>
              Check your shipping address, then continue to Stripe&apos;s secure checkout page.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            {/* Order summary */}
            <div className="flex items-center gap-3 rounded-lg border bg-muted/30 p-3">
              {listing.images[0] ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={listing.images[0]}
                  alt=""
                  className="size-16 shrink-0 rounded-md object-cover"
                />
              ) : (
                <div className="size-16 shrink-0 rounded-md bg-muted" />
              )}
              <div className="min-w-0 flex-1">
                <p className="line-clamp-2 text-sm font-medium">{listing.title}</p>
                <p className="mt-1 text-lg font-bold">{formatTaka(listing.price)}</p>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="shipping-address">Shipping address</Label>
              <Textarea
                id="shipping-address"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                rows={3}
                maxLength={300}
                placeholder="House, road, area, city…"
                disabled={submitting}
                autoFocus
              />
              <p className="text-xs text-muted-foreground">
                The seller uses this address to ship your item. You can edit it on your profile
                for next time.
              </p>
            </div>

            {error && (
              <div
                role="alert"
                className="space-y-1.5 rounded-md border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive"
              >
                <p>{error}</p>
                {savedOrderId && (
                  <p>
                    <Link
                      href="/dashboard/user/orders"
                      className="font-medium underline underline-offset-4"
                    >
                      Pay from My Orders instead
                    </Link>
                  </p>
                )}
              </div>
            )}

            <p className="flex items-center justify-center gap-1.5 text-xs text-muted-foreground">
              <Lock className="size-3.5" /> Payments are processed securely by Stripe.
            </p>
          </div>

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setOpen(false)}
              disabled={submitting}
            >
              Cancel
            </Button>
            <Button onClick={() => void startCheckout()} disabled={submitting}>
              {submitting ? (
                <>
                  <Loader2 className="mr-1 size-4 animate-spin" /> Redirecting to Stripe…
                </>
              ) : (
                <>
                  <Lock className="mr-1 size-4" /> Continue to checkout
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
