import { io, type Socket } from "socket.io-client";
import { API_URL, getToken } from "@/lib/api";

let socket: Socket | null = null;

/**
 * Shared Socket.IO client for the buyer ↔ seller chat. Connects lazily with
 * the stored JWT; later calls refresh the auth token (it rotates on reload).
 * Returns null while signed out — callers treat that as "REST only".
 */
export function getSocket(): Socket | null {
  const token = getToken();
  if (!token) return null;

  if (!socket) {
    socket = io(API_URL, {
      auth: { token },
      transports: ["websocket", "polling"],
      reconnection: true,
    });
  } else {
    socket.auth = { token };
    if (!socket.connected) socket.connect();
  }
  return socket;
}

/** Called on sign-out so no stale socket keeps a session alive. */
export function disconnectSocket(): void {
  socket?.disconnect();
  socket = null;
}
