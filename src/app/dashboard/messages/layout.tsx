"use client";

import RequireAuth from "@/components/auth/require-auth";
import AdminNav from "@/components/dashboard/admin-nav";
import SellerNav from "@/components/dashboard/seller-nav";
import UserNav from "@/components/dashboard/user-nav";
import { useAuth } from "@/providers/auth-provider";

/**
 * Shared inbox shell: /dashboard/messages is one page for every role, so it
 * renders the nav of whatever account is signed in.
 */
export default function MessagesLayout({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();

  return (
    <RequireAuth>
      <div>
        <div className="mx-auto max-w-6xl px-4 pt-8">
          {user?.role === "admin" ? (
            <AdminNav />
          ) : user?.role === "seller" ? (
            <SellerNav />
          ) : (
            <UserNav />
          )}
        </div>
        <div className="mx-auto max-w-6xl px-4 pt-6">{children}</div>
      </div>
    </RequireAuth>
  );
}
