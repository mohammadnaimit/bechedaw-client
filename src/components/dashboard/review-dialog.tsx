"use client";

import { useEffect, useState } from "react";
import { Star } from "lucide-react";
import { toast } from "sonner";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import api, { getErrorMessage } from "@/lib/api";
import { cn } from "@/lib/utils";

/**
 * "Leave a review" dialog shared by the orders list and the order details page.
 * The API accepts exactly one review per delivered order.
 */
export default function ReviewDialog({
  order,
  onClose,
  onSubmitted,
}: {
  /** The delivered order being reviewed, or null when the dialog is closed. */
  order: { _id: string; listingTitle: string } | null;
  onClose: () => void;
  onSubmitted: () => void | Promise<void>;
}) {
  const [rating, setRating] = useState("5");
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (order) {
      setRating("5");
      setComment("");
    }
  }, [order]);

  async function submit() {
    if (!order) return;
    setSubmitting(true);
    try {
      await api.post("/api/reviews", {
        orderId: order._id,
        rating: Number(rating),
        comment: comment.trim(),
      });
      toast.success("Thanks for your review!", {
        description: "It now appears on the seller's profile and listing.",
      });
      onClose();
      await onSubmitted();
    } catch (err) {
      toast.error("Could not submit review", { description: getErrorMessage(err) });
    } finally {
      setSubmitting(false);
    }
  }

  const numericRating = Number(rating);

  return (
    <Dialog open={!!order} onOpenChange={(open) => !open && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Review your order</DialogTitle>
          <DialogDescription>{order?.listingTitle}</DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="space-y-2">
            <Label>Rating</Label>
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-1">
                {[1, 2, 3, 4, 5].map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => setRating(String(n))}
                    aria-label={`${n} star${n === 1 ? "" : "s"}`}
                    aria-pressed={numericRating >= n}
                    className="rounded p-0.5 transition hover:scale-110"
                  >
                    <Star
                      className={cn(
                        "size-6",
                        numericRating >= n
                          ? "fill-saffron text-saffron"
                          : "text-muted-foreground/40",
                      )}
                    />
                  </button>
                ))}
              </div>
              <Select value={rating} onValueChange={setRating}>
                <SelectTrigger className="w-24">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {[5, 4, 3, 2, 1].map((n) => (
                    <SelectItem key={n} value={String(n)}>
                      {n} ★
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="review-comment">Comment (optional)</Label>
            <Textarea
              id="review-comment"
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              rows={4}
              maxLength={1000}
              placeholder="How was the item and the seller?"
            />
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={() => void submit()} disabled={submitting}>
            {submitting ? "Submitting…" : "Submit review"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
