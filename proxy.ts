/**
 * API proxy (imported by next.config.ts).
 *
 * The browser never talks to the Express server directly: every request to
 * /api, /uploads or /socket.io is forwarded to the backend from the Next.js
 * server. The app is therefore same-origin — no CORS, no cross-site cookies,
 * and the backend URL is configured in exactly one place.
 *
 * Target resolution (first match wins):
 *   1. API_PROXY_TARGET       — server-side env, e.g. the Render URL in prod
 *   2. NEXT_PUBLIC_API_URL    — kept for backwards compatibility
 *   3. http://localhost:5000  — development default
 */
const target =
  process.env.API_PROXY_TARGET ||
  process.env.NEXT_PUBLIC_API_URL ||
  "http://localhost:5000";

export default function rewrites() {
  return [
    // REST API + BetterAuth (sign-in, session, token exchange)
    { source: "/api/:path*", destination: `${target}/api/:path*` },
    // Uploaded documents (seller NID / business documents)
    { source: "/uploads/:path*", destination: `${target}/uploads/:path*` },
    // Socket.IO realtime chat — engine.io always requests "/socket.io/?…"
    // with a trailing slash and the backend only answers that exact path.
    { source: "/socket.io", destination: `${target}/socket.io/` },
    { source: "/socket.io/:path*", destination: `${target}/socket.io/:path*` },
  ];
}
