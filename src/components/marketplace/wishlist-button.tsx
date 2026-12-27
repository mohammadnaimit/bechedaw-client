"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Heart } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import api, { getErrorMessage } from "@/lib/api";
import { cn } from "@/lib/utils";
import { useAuth } from "@/providers/auth-provider";

/**
 * "Save to wishlist" toggle for the listing detail page.
 * Visitors are sent to /login and brought back to this listing afterwards.
 */
export default function WishlistButton({ listingId }: { listingId: string }) {
  const router = useRouter();
  const { user, loading } = useAuth();
  const [wishlisted, setWishlisted] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    setWishlisted(Boolean(user?.wishlist?.includes(listingId)));
  }, [user, listingId]);

  async function toggle() {
    if (loading || busy) return;
    if (!user) {
      router.push(`/login?next=${encodeURIComponent(`/listings/${listingId}`)}`);
      return;
    }
    setBusy(true);
    try {
      const { data } = await api.post<{ wishlisted: boolean }>(
        `/api/users/me/wishlist/${listingId}`,
      );
      setWishlisted(data.wishlisted);
      toast.success(data.wishlisted ? "Saved to your wishlist" : "Removed from your wishlist");
    } catch (err) {
      toast.error("Could not update wishlist", { description: getErrorMessage(err) });
    } finally {
      setBusy(false);
    }
  }

  return (
    <Button
      type="button"
      variant="outline"
      onClick={() => void toggle()}
      disabled={busy}
      aria-pressed={wishlisted}
      className={cn("w-full rounded-xl", wishlisted && "border-rose-300 bg-rose-50 text-rose-600 hover:bg-rose-100 dark:border-rose-500/40 dark:bg-rose-500/10 dark:text-rose-400")}
    >
      <Heart className={cn("size-4", wishlisted && "fill-current")} />
      {wishlisted ? "Saved to wishlist" : "Save for later"}
    </Button>
  );
}
