"use client";

import RequireAuth from "@/components/auth/require-auth";
import AdminNav from "@/components/dashboard/admin-nav";

/**
 * Admin section shell: every /dashboard/admin/* page shares the role guard,
 * the heading and the tab navigation.
 */
export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <RequireAuth roles={["admin"]}>
      <div className="mx-auto max-w-7xl px-4 py-8">
        <div className="mb-5">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">
            Administration
          </p>
          <h1 className="mt-1 text-2xl font-extrabold tracking-tight sm:text-3xl">
            Admin Dashboard
          </h1>
          <p className="mt-1 text-muted-foreground">
            Moderation, sellers, orders, payments and platform insights.
          </p>
        </div>
        <AdminNav />
        <div className="mt-6">{children}</div>
      </div>
    </RequireAuth>
  );
}
