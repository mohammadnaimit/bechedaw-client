"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/providers/auth-provider";
import PagePlaceholder from "@/components/page-placeholder";

/**
 * /dashboard has no content of its own: it forwards visitors to the
 * role-specific dashboard (doc: "Dashboard link (role-specific)").
 */
export default function DashboardIndexPage() {
  const router = useRouter();
  const { user, loading } = useAuth();

  useEffect(() => {
    if (loading || !user) return;
    const target =
      user.role === "admin"
        ? "/dashboard/admin"
        : user.role === "seller"
          ? "/dashboard/seller"
          : "/dashboard/user";
    router.replace(target);
  }, [loading, user, router]);

  if (loading || !user) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-16">
        <div className="h-8 w-56 animate-pulse rounded-md bg-muted" />
        <div className="mt-6 h-64 animate-pulse rounded-xl bg-muted" />
      </div>
    );
  }

  // Fallback while the redirect is in flight.
  return (
    <PagePlaceholder title="Dashboard" description="Redirecting to your dashboard…" />
  );
}
