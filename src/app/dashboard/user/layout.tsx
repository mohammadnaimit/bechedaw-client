"use client";

import RequireAuth from "@/components/auth/require-auth";
import UserNav from "@/components/dashboard/user-nav";

/**
 * Buyer account shell: guards every /dashboard/user/* route (any signed-in
 * role may buy, so no role restriction) and shows the shared tab navigation.
 */
export default function UserLayout({ children }: { children: React.ReactNode }) {
  return (
    <RequireAuth>
      <div>
        <div className="mx-auto max-w-6xl px-4 pt-8">
          <UserNav />
        </div>
        {children}
      </div>
    </RequireAuth>
  );
}
