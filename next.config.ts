import type { NextConfig } from "next";
import rewrites from "./proxy";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  // Same-origin API proxy — see proxy.ts for the routes and target.
  // Socket.IO requests "/socket.io/?…" with a trailing slash; without this
  // Next redirects it before the rewrite can run.
  skipTrailingSlashRedirect: true,
  rewrites,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
