import { Suspense } from "react";
import RequireAuth from "@/components/auth/require-auth";
import ListingsBrowser from "@/components/marketplace/listings-browser";

export const metadata = { title: "Browse Listings" };

export default function ListingsPage() {
  return (
    <RequireAuth>
      <div className="mx-auto max-w-7xl px-4 py-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Browse listings</h1>
        <p className="mt-1 text-muted-foreground">
          Search, filter and sort approved listings from verified community sellers.
        </p>
      </div>

      <Suspense
        fallback={
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="h-80 animate-pulse rounded-xl bg-muted" />
            ))}
          </div>
        }
      >
        <ListingsBrowser />
      </Suspense>
      </div>
    </RequireAuth>
  );
}
