"use client";

import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { Check, CheckCheck, Loader2, Send, Store } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import api, { getErrorMessage } from "@/lib/api";
import type { ChatMessage, OpenedConversation } from "@/lib/chat-types";
import { getSocket } from "@/lib/socket";
import { cn } from "@/lib/utils";
import { useAuth } from "@/providers/auth-provider";

type Props = {
  listingId: string;
  /** Sellers pass the buyer they are replying to; buyers omit it. */
  buyerId?: string;
  className?: string;
  /** Fires once the conversation descriptor is known (for dialog titles). */
  onOpened?: (conversation: OpenedConversation) => void;
};

function formatTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

/**
 * One buyer ↔ seller thread about a listing: loads the conversation and
 * history over REST, then mirrors it in real time over Socket.IO.
 */
export default function ChatThread({ listingId, buyerId, className, onOpened }: Props) {
  const { user } = useAuth();
  const [conversation, setConversation] = useState<OpenedConversation | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);
  const [reload, setReload] = useState(0);

  const bottomRef = useRef<HTMLDivElement | null>(null);
  const conversationRef = useRef<OpenedConversation | null>(null);
  const readTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => {
    conversationRef.current = conversation;
  }, [conversation]);

  /* Keep the latest onOpened callback without re-running the load effect. */
  const onOpenedRef = useRef(onOpened);
  useEffect(() => {
    onOpenedRef.current = onOpened;
  }, [onOpened]);

  const scheduleRead = useCallback(() => {
    if (readTimer.current) clearTimeout(readTimer.current);
    readTimer.current = setTimeout(() => {
      const current = conversationRef.current;
      const socket = getSocket();
      if (current && socket) {
        socket.emit("conversation:read", {
          listingId: current.listingId,
          buyerId: current.buyerId,
        });
      }
    }, 600);
  }, []);

  /* Open the conversation + load history. */
  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");
    setConversation(null);
    setMessages([]);

    void (async () => {
      try {
        const { data } = await api.post<{ conversation: OpenedConversation }>(
          "/api/chat/conversations",
          { listingId, ...(buyerId ? { buyerId } : {}) },
        );
        if (!active) return;
        setConversation(data.conversation);
        onOpenedRef.current?.(data.conversation);

        const history = await api.get<{ messages: ChatMessage[] }>("/api/chat/messages", {
          params: { listingId, buyerId: data.conversation.buyerId },
        });
        if (!active) return;
        setMessages(history.data.messages);
        scheduleRead();
      } catch (err) {
        if (active) setError(getErrorMessage(err));
      } finally {
        if (active) setLoading(false);
      }
    })();

    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [listingId, buyerId, reload]);

  /* Real-time mirror + read receipts. */
  useEffect(() => {
    if (!conversation) return;
    const socket = getSocket();
    if (!socket) return;

    const onNew = (message: ChatMessage) => {
      if (message.listingId !== conversation.listingId) return;
      if (message.buyerId !== conversation.buyerId) return;
      setMessages((prev) =>
        prev.some((item) => item._id === message._id) ? prev : [...prev, message],
      );
      if (message.senderId !== user?.id) scheduleRead();
    };

    const onRead = (event: { listingId: string; buyerId: string; by: string }) => {
      if (event.listingId !== conversation.listingId) return;
      if (event.buyerId !== conversation.buyerId) return;
      if (event.by === user?.id) return;
      const now = new Date().toISOString();
      setMessages((prev) =>
        prev.map((message) =>
          message.senderId === user?.id && !message.readAt
            ? { ...message, readAt: now }
            : message,
        ),
      );
    };

    socket.emit("conversation:join", {
      listingId: conversation.listingId,
      buyerId: conversation.buyerId,
    });
    socket.on("message:new", onNew);
    socket.on("conversation:read", onRead);

    return () => {
      socket.emit("conversation:leave", {
        listingId: conversation.listingId,
        buyerId: conversation.buyerId,
      });
      socket.off("message:new", onNew);
      socket.off("conversation:read", onRead);
    };
  }, [conversation, user?.id, scheduleRead]);

  /* Keep the newest message in view. */
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length]);

  useEffect(() => () => {
    if (readTimer.current) clearTimeout(readTimer.current);
  }, []);

  async function handleSend(event: FormEvent) {
    event.preventDefault();
    const body = text.trim();
    if (!conversation || !body || sending) return;

    setSending(true);
    try {
      const { data } = await api.post<{ message: ChatMessage }>("/api/chat/messages", {
        listingId: conversation.listingId,
        buyerId: conversation.buyerId,
        text: body,
      });
      setMessages((prev) =>
        prev.some((item) => item._id === data.message._id) ? prev : [...prev, data.message],
      );
      setText("");
    } catch (err) {
      toast.error("Could not send message", { description: getErrorMessage(err) });
    } finally {
      setSending(false);
    }
  }

  if (loading) {
    return (
      <div className={cn("flex h-full flex-col gap-3 p-4", className)}>
        <div className="h-12 animate-pulse rounded-xl bg-muted" />
        <div className="h-16 w-2/3 animate-pulse rounded-2xl bg-muted" />
        <div className="ml-auto h-14 w-1/2 animate-pulse rounded-2xl bg-muted" />
        <div className="h-16 w-3/5 animate-pulse rounded-2xl bg-muted" />
      </div>
    );
  }

  if (error || !conversation) {
    return (
      <div className={cn("flex h-full flex-col items-center justify-center gap-3 p-6 text-center", className)}>
        <p className="text-sm text-muted-foreground">{error || "Conversation not found."}</p>
        <Button variant="outline" size="sm" onClick={() => setReload((n) => n + 1)}>
          Try again
        </Button>
      </div>
    );
  }

  const otherParty =
    conversation.role === "buyer" ? conversation.seller : conversation.buyer;

  return (
    <div className={cn("flex h-full min-h-0 flex-col", className)}>
      {/* Thread header */}
      <div className="flex items-center gap-3 border-b px-4 py-3">
        <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
          <Store className="size-4" />
        </div>
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold">
            {otherParty?.businessName || otherParty?.name || "Seller"}
          </p>
          <Link
            href={`/listings/${conversation.listing._id}`}
            className="block truncate text-xs text-muted-foreground hover:text-primary"
          >
            {conversation.listing.title} · ৳{conversation.listing.price.toLocaleString()}
          </Link>
        </div>
      </div>

      {/* Messages */}
      <div className="min-h-0 flex-1 space-y-3 overflow-y-auto px-4 py-4">
        {messages.length === 0 && (
          <p className="py-8 text-center text-sm text-muted-foreground">
            No messages yet — say hello and ask anything about this item.
          </p>
        )}
        {messages.map((message) => {
          const mine = message.senderId === user?.id;
          return (
            <div key={message._id} className={cn("flex", mine ? "justify-end" : "justify-start")}>
              <div
                className={cn(
                  "max-w-[80%] rounded-2xl px-3.5 py-2 text-sm",
                  mine ? "bg-primary text-primary-foreground" : "bg-muted",
                )}
              >
                <p className="whitespace-pre-wrap break-words">{message.text}</p>
                <div
                  className={cn(
                    "mt-1 flex items-center gap-1 text-[10px]",
                    mine ? "justify-end text-primary-foreground/70" : "text-muted-foreground",
                  )}
                >
                  <time>{formatTime(message.createdAt)}</time>
                  {mine &&
                    (message.readAt ? (
                      <CheckCheck className="size-3" aria-label="Read" />
                    ) : (
                      <Check className="size-3" aria-label="Sent" />
                    ))}
                </div>
              </div>
            </div>
          );
        })}
        <div ref={bottomRef} />
      </div>

      {/* Composer */}
      <form onSubmit={handleSend} className="flex items-center gap-2 border-t px-4 py-3">
        <input
          value={text}
          onChange={(event) => setText(event.target.value)}
          placeholder="Type a message…"
          maxLength={2000}
          className="h-10 w-full rounded-full border border-input bg-background px-4 text-sm outline-none ring-primary/40 transition focus:ring-2"
        />
        <Button
          type="submit"
          size="icon"
          className="size-10 shrink-0 rounded-full"
          disabled={sending || !text.trim()}
          aria-label="Send message"
        >
          {sending ? <Loader2 className="size-4 animate-spin" /> : <Send className="size-4" />}
        </Button>
      </form>
    </div>
  );
}
