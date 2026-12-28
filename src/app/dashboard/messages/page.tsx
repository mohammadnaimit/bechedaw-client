"use client";

import { Suspense, useCallback, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, MessageCircle, MessagesSquare, Store } from "lucide-react";
import ChatThread from "@/components/chat/chat-thread";
import { Button } from "@/components/ui/button";
import api, { getErrorMessage } from "@/lib/api";
import type { ChatConversation } from "@/lib/chat-types";
import { getSocket } from "@/lib/socket";
import { cn } from "@/lib/utils";
import { formatRelativeTime } from "@/lib/notification-types";
import { useAuth } from "@/providers/auth-provider";

/**
 * Shared inbox for both roles: buyers and sellers see every thread they take
 * part in. Deep links come from notifications
 * (/dashboard/messages?listing=…&buyer=…).
 */
function MessagesInner() {
  const { user } = useAuth();
  const searchParams = useSearchParams();
  const initialListing = searchParams.get("listing");
  const initialBuyer = searchParams.get("buyer");

  const [conversations, setConversations] = useState<ChatConversation[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selected, setSelected] = useState<{ listingId: string; buyerId: string } | null>(
    initialListing && initialBuyer
      ? { listingId: initialListing, buyerId: initialBuyer }
      : null,
  );

  const load = useCallback(async () => {
    try {
      const { data } = await api.get<{ conversations: ChatConversation[] }>(
        "/api/chat/conversations",
      );
      setConversations(data.conversations);
      setError("");
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  /* Refresh the list whenever any thread updates in real time. */
  useEffect(() => {
    const socket = getSocket();
    if (!socket) return;
    const onUpdate = () => void load();
    socket.on("conversation:update", onUpdate);
    return () => {
      socket.off("conversation:update", onUpdate);
    };
  }, [load]);

  const selectedConversation = selected
    ? conversations.find(
        (item) => item.listingId === selected.listingId && item.buyerId === selected.buyerId,
      )
    : undefined;

  const otherPartyName = selectedConversation?.otherParty?.businessName
    || selectedConversation?.otherParty?.name
    || "Conversation";

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Messages</h1>
        <p className="text-sm text-muted-foreground">
          Chat with buyers and sellers about listings — messages arrive in real time.
        </p>
      </div>

      <div className="grid min-h-[540px] gap-4 lg:grid-cols-[340px_1fr]">
        {/* Conversation list — the only pane shown below lg until a thread opens */}
        <div
          className={cn(
            "min-h-0 flex-col overflow-hidden rounded-2xl border bg-card",
            selected ? "hidden lg:flex" : "flex max-h-[70vh]",
          )}
        >
          <div className="border-b px-4 py-3 text-sm font-semibold">Inbox</div>
          <div className="min-h-0 flex-1 overflow-y-auto">
            {loading && (
              <div className="space-y-2 p-3">
                {Array.from({ length: 3 }).map((_, index) => (
                  <div key={index} className="h-16 animate-pulse rounded-xl bg-muted" />
                ))}
              </div>
            )}
            {!loading && error && (
              <div className="p-4 text-center text-sm text-muted-foreground">
                <p>{error}</p>
                <Button variant="outline" size="sm" className="mt-3" onClick={() => void load()}>
                  Try again
                </Button>
              </div>
            )}
            {!loading && !error && conversations.length === 0 && (
              <div className="flex flex-col items-center gap-2 p-8 text-center text-sm text-muted-foreground">
                <MessagesSquare className="size-8 text-muted-foreground/60" />
                <p>No conversations yet.</p>
                <p className="text-xs">
                  Buyers can start a chat from any listing page — sellers reply here.
                </p>
              </div>
            )}
            {!loading &&
              !error &&
              conversations.map((item) => {
                const active =
                  selected?.listingId === item.listingId && selected?.buyerId === item.buyerId;
                return (
                  <button
                    key={`${item.listingId}-${item.buyerId}`}
                    type="button"
                    onClick={() =>
                      setSelected({ listingId: item.listingId, buyerId: item.buyerId })
                    }
                    className={cn(
                      "flex w-full items-start gap-3 border-b px-4 py-3 text-left transition hover:bg-muted/60",
                      active && "bg-primary/10 hover:bg-primary/10",
                    )}
                  >
                    <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
                      {item.role === "seller" ? (
                        <Store className="size-4" />
                      ) : (
                        <MessageCircle className="size-4" />
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-baseline justify-between gap-2">
                        <p className="truncate text-sm font-medium">
                          {item.otherParty?.businessName || item.otherParty?.name || "User"}
                        </p>
                        {item.lastAt && (
                          <span className="shrink-0 text-[10px] text-muted-foreground">
                            {formatRelativeTime(item.lastAt)}
                          </span>
                        )}
                      </div>
                      <p className="truncate text-xs text-muted-foreground">
                        {item.listing?.title ?? "Listing"}
                      </p>
                      <div className="mt-0.5 flex items-center justify-between gap-2">
                        <p className="truncate text-xs text-muted-foreground/80">
                          {item.lastText}
                        </p>
                        {item.unread > 0 && (
                          <span className="flex h-4 min-w-4 shrink-0 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-semibold text-primary-foreground">
                            {item.unread}
                          </span>
                        )}
                      </div>
                    </div>
                  </button>
                );
              })}
          </div>
        </div>

        {/* Thread pane — takes over the whole width below lg once opened */}
        <div
          className={cn(
            "min-h-0 flex-col overflow-hidden rounded-2xl border bg-card",
            selected ? "flex" : "hidden lg:flex",
          )}
        >
          {selected ? (
            <>
              <div className="flex items-center justify-between gap-2 border-b px-4 py-3">
                <div className="flex min-w-0 items-center gap-1.5">
                  <Button
                    variant="ghost"
                    size="icon"
                    className="size-7 shrink-0 lg:hidden"
                    aria-label="Back to inbox"
                    onClick={() => setSelected(null)}
                  >
                    <ArrowLeft className="size-4" />
                  </Button>
                  <p className="truncate text-sm font-semibold">{otherPartyName}</p>
                </div>
                <Link
                  href={`/listings/${selected.listingId}`}
                  className="shrink-0 text-xs text-primary hover:underline"
                >
                  View listing
                </Link>
              </div>
              <div className="min-h-0 flex-1">
                <ChatThread listingId={selected.listingId} buyerId={selected.buyerId} />
              </div>
            </>
          ) : (
            <div className="flex flex-1 flex-col items-center justify-center gap-3 p-8 text-center">
              <MessagesSquare className="size-10 text-muted-foreground/50" />
              <p className="text-sm font-medium">Select a conversation</p>
              <p className="max-w-xs text-xs text-muted-foreground">
                Pick a thread from the inbox to read and reply. Signed in as{" "}
                {user?.name ?? "…"}.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function MessagesPage() {
  return (
    <Suspense
      fallback={
        <div className="h-[340px] animate-pulse rounded-2xl bg-muted lg:h-[540px]" />
      }
    >
      <MessagesInner />
    </Suspense>
  );
}
