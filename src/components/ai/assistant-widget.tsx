"use client";

import { useEffect, useRef, useState } from "react";
import { Bot, Send, SquarePen, X } from "lucide-react";
import AssistantMessage, {
  AssistantErrorMessage,
  AssistantTypingIndicator,
} from "@/components/ai/assistant-message";
import { Button } from "@/components/ui/button";
import api, { getErrorMessage } from "@/lib/api";
import {
  ASSISTANT_NAME,
  MAX_MESSAGE_LENGTH,
  OPEN_ASSISTANT_EVENT,
  SUGGESTED_PROMPTS,
  WELCOME_ID,
  WELCOME_MESSAGE,
  toApiMessages,
  type AssistantApiMessage,
  type AssistantReply,
  type ChatMessage,
} from "@/lib/assistant-types";
import { cn } from "@/lib/utils";

let messageSeq = 0;
function nextMessageId() {
  messageSeq += 1;
  return `msg-${Date.now()}-${messageSeq}`;
}

/**
 * Bechedaw Assistant — floating AI shopping assistant (Challenge 1).
 *
 * Every request goes to POST /api/ai/chat on our backend, which calls
 * Gemini server-side; the API key never reaches the browser. Replies are
 * rendered with verified listing cards returned by the backend, and all
 * loading / error / retry states are handled inline.
 */
export default function AssistantWidget() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([WELCOME_MESSAGE]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  /** History of the failed request so "Try again" can resend it. */
  const [failedHistory, setFailedHistory] = useState<AssistantApiMessage[] | null>(null);

  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  // Let other UI (e.g. the home hero button) open the widget.
  useEffect(() => {
    const handleOpen = () => setOpen(true);
    window.addEventListener(OPEN_ASSISTANT_EVENT, handleOpen);
    return () => window.removeEventListener(OPEN_ASSISTANT_EVENT, handleOpen);
  }, []);

  // Close with Escape and focus the composer while open.
  useEffect(() => {
    if (!open) return;
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", handleKey);
    const focusTimer = window.setTimeout(() => inputRef.current?.focus(), 50);
    return () => {
      window.removeEventListener("keydown", handleKey);
      window.clearTimeout(focusTimer);
    };
  }, [open]);

  // Keep the newest message / indicator in view.
  useEffect(() => {
    const el = scrollRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [messages, loading, error, open]);

  async function ask(history: AssistantApiMessage[]) {
    setLoading(true);
    setError("");
    setFailedHistory(null);
    try {
      const { data } = await api.post<AssistantReply>("/api/ai/chat", { messages: history });
      setMessages((prev) => [
        ...prev,
        {
          id: nextMessageId(),
          role: "assistant",
          content: data.reply,
          listings: data.listings ?? [],
        },
      ]);
    } catch (err) {
      setError(getErrorMessage(err));
      setFailedHistory(history);
    } finally {
      setLoading(false);
    }
  }

  function send(raw: string) {
    const content = raw.trim().slice(0, MAX_MESSAGE_LENGTH);
    if (!content || loading) return;

    const next = [...messages, { id: nextMessageId(), role: "user" as const, content }];
    setMessages(next);
    setInput("");
    void ask(toApiMessages(next));
  }

  function startNewChat() {
    if (loading) return;
    setMessages([WELCOME_MESSAGE]);
    setInput("");
    setError("");
    setFailedHistory(null);
    inputRef.current?.focus();
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      send(input);
    }
  }

  const showSuggestions = messages.length === 1 && messages[0]?.id === WELCOME_ID && !loading;
  const overLimit = input.length >= MAX_MESSAGE_LENGTH;

  return (
    <>
      {/* Launcher */}
      {!open && (
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label={`Open ${ASSISTANT_NAME}`}
          className="no-print fixed bottom-5 right-5 z-50 flex items-center gap-2 rounded-full bg-primary px-4 py-3 text-sm font-semibold text-primary-foreground shadow-lg shadow-primary/25 ring-1 ring-black/5 transition hover:-translate-y-0.5 hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 sm:bottom-6 sm:right-6"
        >
          <Bot className="size-5" aria-hidden />
          <span className="hidden sm:inline">Ask Assistant</span>
        </button>
      )}

      {/* Chat panel */}
      {open && (
        <section
          role="dialog"
          aria-label={ASSISTANT_NAME}
          aria-modal="false"
          className="no-print fixed inset-x-3 bottom-3 top-16 z-50 flex flex-col overflow-hidden rounded-2xl border border-border bg-background shadow-2xl sm:inset-x-auto sm:bottom-6 sm:right-6 sm:top-auto sm:h-[620px] sm:max-h-[calc(100vh-3rem)] sm:w-[400px]"
        >
          {/* Header */}
          <header className="flex items-center gap-3 border-b border-border bg-gradient-to-r from-primary to-primary/85 px-4 py-3 text-primary-foreground">
            <span
              className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary-foreground/15"
              aria-hidden
            >
              <Bot className="size-5" />
            </span>
            <div className="min-w-0 flex-1">
              <h2 className="truncate text-sm font-semibold">{ASSISTANT_NAME}</h2>
              <p className="flex items-center gap-1.5 text-xs text-primary-foreground/80">
                <span className="size-1.5 rounded-full bg-green-300" aria-hidden />
                AI shopping assistant · Gemini
              </p>
            </div>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={startNewChat}
              disabled={loading || messages.length === 1}
              aria-label="Start a new chat"
              title="New chat"
              className="text-primary-foreground hover:bg-primary-foreground/15 hover:text-primary-foreground disabled:opacity-40"
            >
              <SquarePen className="size-4" />
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={() => setOpen(false)}
              aria-label="Close assistant"
              className="text-primary-foreground hover:bg-primary-foreground/15 hover:text-primary-foreground"
            >
              <X className="size-5" />
            </Button>
          </header>

          {/* Messages */}
          <div
            ref={scrollRef}
            className="flex-1 space-y-4 overflow-y-auto px-4 py-4"
            aria-live="polite"
          >
            {messages.map((message) => (
              <AssistantMessage
                key={message.id}
                message={message}
                onNavigate={() => setOpen(false)}
              />
            ))}

            {showSuggestions && (
              <div className="space-y-2 pl-9">
                <p className="text-xs font-medium text-muted-foreground">Try asking</p>
                <div className="flex flex-wrap gap-2">
                  {SUGGESTED_PROMPTS.map((prompt) => (
                    <button
                      key={prompt}
                      type="button"
                      onClick={() => send(prompt)}
                      className="rounded-full border border-border bg-background px-3 py-1.5 text-left text-xs font-medium text-foreground transition hover:border-primary/50 hover:bg-primary/5 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      {prompt}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {loading && <AssistantTypingIndicator />}

            {error && !loading && (
              <AssistantErrorMessage
                message={error}
                onRetry={failedHistory ? () => void ask(failedHistory) : undefined}
                retrying={loading}
              />
            )}
          </div>

          {/* Composer */}
          <div className="border-t border-border bg-muted/30 px-3 pb-3 pt-2">
            <form
              onSubmit={(event) => {
                event.preventDefault();
                send(input);
              }}
              className="flex items-end gap-2 rounded-xl border border-input bg-background p-1.5 pl-3 focus-within:border-ring focus-within:ring-2 focus-within:ring-ring/40"
            >
              <textarea
                ref={inputRef}
                value={input}
                onChange={(event) => setInput(event.target.value.slice(0, MAX_MESSAGE_LENGTH))}
                onKeyDown={handleKeyDown}
                rows={1}
                placeholder="Ask about products, prices, buying…"
                aria-label="Message Bechedaw Assistant"
                className="max-h-28 min-h-9 flex-1 resize-none bg-transparent py-2 text-sm leading-snug outline-none placeholder:text-muted-foreground"
              />
              <Button
                type="submit"
                size="icon"
                disabled={loading || !input.trim()}
                aria-label="Send message"
                className={cn("size-9 shrink-0", loading && "opacity-70")}
              >
                <Send className="size-4" />
              </Button>
            </form>
            <div className="mt-1.5 flex flex-wrap items-center justify-between gap-x-2 px-1 text-[11px] text-muted-foreground">
              <span>Enter to send · Shift+Enter for a new line</span>
              <span className={cn(overLimit && "font-medium text-destructive")}>
                {input.length}/{MAX_MESSAGE_LENGTH}
              </span>
            </div>
            <p className="mt-0.5 px-1 text-[11px] text-muted-foreground">
              Recommended listings come live from Bechedaw. The assistant can make mistakes — check
              the listing page before buying.
            </p>
          </div>
        </section>
      )}
    </>
  );
}
