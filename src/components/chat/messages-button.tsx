"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { MessagesSquare } from "lucide-react";
import api from "@/lib/api";
import { getSocket } from "@/lib/socket";
import { useAuth } from "@/providers/auth-provider";

/**
 * Unread chat-message count for the header badge. Refreshes whenever any
 * thread updates over Socket.IO, with a slow polling fallback so the badge
 * stays correct even if the socket reconnects late. Signed out → 0.
 */
export function useUnreadChatCount(): number {
  const { user } = useAuth();
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (!user) {
      setCount(0);
      return;
    }
    let active = true;
    const load = async () => {
      try {
        const { data } = await api.get<{ count: number }>("/api/chat/unread-count");
        if (active && typeof data.count === "number") setCount(data.count);
      } catch {
        // The badge is best-effort; the next tick will retry.
      }
    };

    void load();
    const socket = getSocket();
    socket?.on("conversation:update", load);
    const timer = setInterval(() => void load(), 60_000);

    return () => {
      active = false;
      socket?.off("conversation:update", load);
      clearInterval(timer);
    };
  }, [user]);

  return count;
}

/** Header icon that opens the shared inbox, with an unread badge. */
export default function MessagesButton({ count }: { count: number }) {
  const { user } = useAuth();
  if (!user) return null;

  return (
    <Link
      href="/dashboard/messages"
      aria-label={count > 0 ? `Messages, ${count} unread` : "Messages"}
      className="relative hidden size-9 items-center justify-center rounded-full text-muted-foreground transition hover:bg-muted hover:text-foreground sm:flex"
    >
      <MessagesSquare className="size-5" />
      {count > 0 && (
        <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-semibold text-primary-foreground">
          {count > 9 ? "9+" : count}
        </span>
      )}
    </Link>
  );
}
