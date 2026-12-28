"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/providers/auth-provider";
import type { Role } from "@/types/auth";

/**
 * Client-side guard: sends visitors to /login when a protected page needs a
 * signed-in user (and to /unauthorized when the role does not match).
 * Server-side checks still exist on the API — this only improves UX.
 */
export default function RequireAuth({
  children,
  roles,
}: {
  children: React.ReactNode;
  /** Optional role allow-list, e.g. roles={["seller", "admin"]}. */
  roles?: Role[];
}) {
  const { user, loading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (loading) return;
    if (!user) {
      // Keep the query string too, so a guest who searched "?q=…" or followed
      // a deep link lands on exactly that view after signing in.
      router.replace(`/login?next=${encodeURIComponent(pathname + window.location.search)}`);
      return;
    }
    if (roles && roles.length > 0 && !roles.includes(user.role)) {
      router.replace("/unauthorized");
    }
  }, [loading, user, router, pathname, roles]);

  if (loading || !user || (roles && roles.length > 0 && !roles.includes(user.role))) {
    return (
      <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-16">
        <div className="h-8 w-48 animate-pulse rounded-md bg-muted" />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-40 animate-pulse rounded-lg bg-muted" />
          ))}
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
