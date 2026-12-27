"use client";

import RequireAuth from "@/components/auth/require-auth";
import PendingSeller from "@/components/dashboard/pending-seller";
import SellerNav from "@/components/dashboard/seller-nav";
import { useAuth } from "@/providers/auth-provider";

/**
 * Seller section shell. Only approved sellers see the seller pages; pending
 * (or rejected) seller accounts get a dedicated approval-status screen on
 * every /dashboard/seller/* route instead of an "unauthorized" error.
 */
export default function SellerLayout({ children }: { children: React.ReactNode }) {
  return (
    <RequireAuth roles={["seller"]}>
      <SellerLayoutInner>{children}</SellerLayoutInner>
    </RequireAuth>
  );
}

function SellerLayoutInner({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();

  if (user?.sellerStatus !== "approved") {
    return (
      <div className="mx-auto max-w-6xl px-4 py-10">
        <PendingSeller />
      </div>
    );
  }

  return (
    <div>
      <div className="mx-auto max-w-6xl px-4 pt-8">
        <SellerNav />
      </div>
      {children}
    </div>
  );
}
