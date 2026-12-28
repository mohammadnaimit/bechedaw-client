"use client";

import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import ChatThread from "@/components/chat/chat-thread";

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Listing the conversation is about; renders nothing until set. */
  listingId: string | null;
  /** Optional sellers reply to a specific buyer from the messages page. */
  buyerId?: string;
  title?: string;
};

/** Modal wrapper around a single chat thread (opened from a listing page). */
export default function ChatDialog({ open, onOpenChange, listingId, buyerId, title }: Props) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="gap-0 overflow-hidden p-0 sm:max-w-xl">
        <DialogHeader className="border-b px-5 py-4 text-left">
          <DialogTitle>{title ?? "Chat with seller"}</DialogTitle>
        </DialogHeader>
        {listingId && (
          <div className="h-[65vh] min-h-0">
            <ChatThread listingId={listingId} buyerId={buyerId} />
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
