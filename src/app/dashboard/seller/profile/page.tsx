"use client";

import { BadgeCheck, Store } from "lucide-react";
import ProfileForm from "@/components/dashboard/profile-form";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/providers/auth-provider";

/**
 * Seller business profile: business name, description, contact details and
 * profile image (shown on the public seller card on every listing).
 */
export default function SellerProfilePage() {
  const { user } = useAuth();

  return (
    <div className="mx-auto max-w-2xl px-4 py-8">
      <div className="mb-6 flex flex-wrap items-center gap-3">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-extrabold tracking-tight">
            <Store className="size-6 text-primary" /> Business Profile
          </h1>
          <p className="mt-1 text-muted-foreground">
            This information appears on your public seller card and listings.
          </p>
        </div>
        {user && (
          <Badge variant="outline" className="ml-auto rounded-full border-primary/30 bg-primary/5 text-primary">
            <BadgeCheck className="mr-1 size-3.5" /> Verified seller
          </Badge>
        )}
      </div>

      <ProfileForm
        showBusiness
        title="Storefront details"
        description="Buyers see your business name, description and photo before they order."
      />
    </div>
  );
}
