"use client";

import Link from "next/link";
import { Bot, ChevronRight, CircleAlert, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { AssistantListing, ChatMessage } from "@/lib/assistant-types";
import { formatTaka } from "@/lib/dashboard-types";
import { conditionLabel } from "@/lib/marketplace-types";
import { cn } from "@/lib/utils";

/** Small assistant avatar used next to assistant bubbles and indicators. */
export function AssistantAvatar({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "flex size-7 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary",
        className,
      )}
      aria-hidden
    >
      <Bot className="size-4" />
    </span>
  );
}

/** Animated loading indicator shown while Gemini is preparing a reply. */
export function AssistantTypingIndicator() {
  return (
    <div className="flex items-start gap-2" role="status" aria-live="polite">
      <AssistantAvatar />
      <div className="rounded-2xl rounded-tl-sm bg-muted px-3.5 py-2.5">
        <span className="sr-only">Bechedaw Assistant is thinking…</span>
        <span className="flex items-center gap-1.5" aria-hidden>
          {[0, 150, 300].map((delay) => (
            <span
              key={delay}
              className="size-1.5 animate-bounce rounded-full bg-muted-foreground/70"
              style={{ animationDelay: `${delay}ms` }}
            />
          ))}
          <span className="ml-1 text-xs text-muted-foreground">Thinking…</span>
        </span>
      </div>
    </div>
  );
}

/** Friendly error bubble with an optional retry action. */
export function AssistantErrorMessage({
  message,
  onRetry,
  retrying = false,
}: {
  message: string;
  onRetry?: () => void;
  retrying?: boolean;
}) {
  return (
    <div className="flex items-start gap-2" role="alert">
      <AssistantAvatar />
      <div className="min-w-0 flex-1 space-y-2 rounded-2xl rounded-tl-sm border border-destructive/30 bg-destructive/10 px-3.5 py-2.5 text-sm text-destructive">
        <p className="flex items-start gap-1.5">
          <CircleAlert className="mt-0.5 size-4 shrink-0" />
          <span>{message}</span>
        </p>
        {onRetry && (
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={onRetry}
            disabled={retrying}
            className="h-7 border-destructive/30 bg-background text-xs text-foreground hover:bg-muted"
          >
            <RefreshCw className={cn("mr-1 size-3.5", retrying && "animate-spin")} /> Try again
          </Button>
        )}
      </div>
    </div>
  );
}

/** One verified, recommended listing rendered as a compact clickable card. */
function RecommendedListing({
  listing,
  onNavigate,
}: {
  listing: AssistantListing;
  onNavigate?: () => void;
}) {
  return (
    <Link
      href={`/listings/${listing._id}`}
      onClick={onNavigate}
      className="group flex items-center gap-3 rounded-xl border bg-background p-2.5 transition hover:border-primary/50 hover:shadow-sm"
    >
      {listing.images[0] ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={listing.images[0]}
          alt=""
          className="size-16 shrink-0 rounded-lg object-cover"
        />
      ) : (
        <div className="size-16 shrink-0 rounded-lg bg-muted" />
      )}
      <div className="min-w-0 flex-1">
        <p className="line-clamp-2 text-sm font-medium leading-snug">{listing.title}</p>
        <p className="mt-0.5 text-sm font-bold">{formatTaka(listing.price)}</p>
        <p className="mt-0.5 truncate text-xs text-muted-foreground">
          {conditionLabel(listing.condition)} · {listing.location}
          {listing.categoryName ? ` · ${listing.categoryName}` : ""}
        </p>
      </div>
      <ChevronRight className="size-4 shrink-0 text-muted-foreground transition group-hover:translate-x-0.5 group-hover:text-primary" />
    </Link>
  );
}

/** One chat bubble: user messages on the right, assistant + listings on the left. */
export default function AssistantMessage({
  message,
  onNavigate,
}: {
  message: ChatMessage;
  onNavigate?: () => void;
}) {
  if (message.role === "user") {
    return (
      <div className="flex justify-end">
        <div className="max-w-[85%] whitespace-pre-wrap break-words rounded-2xl rounded-tr-sm bg-primary px-3.5 py-2.5 text-sm leading-relaxed text-primary-foreground">
          {message.content}
        </div>
      </div>
    );
  }

  const listings = message.listings ?? [];

  return (
    <div className="flex items-start gap-2">
      <AssistantAvatar />
      <div className="min-w-0 flex-1 space-y-2">
        <div className="whitespace-pre-wrap break-words rounded-2xl rounded-tl-sm bg-muted px-3.5 py-2.5 text-sm leading-relaxed">
          {message.content}
        </div>
        {listings.length > 0 && (
          <div className="space-y-2">
            {listings.map((listing) => (
              <RecommendedListing
                key={listing._id}
                listing={listing}
                onNavigate={onNavigate}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
