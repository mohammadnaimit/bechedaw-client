"use client";

import { BadgeCheck } from "lucide-react";
import ProfileForm from "@/components/dashboard/profile-form";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/providers/auth-provider";

/**
 * Admin personal profile (name, photo, phone, address) — the same form the
 * buyer page uses. Reachable from the header's "Profile Settings" link, so
 * admins get a real settings page instead of being bounced to the overview.
 */
export default function AdminProfilePage() {
  const { user } = useAuth();
  if (!user) return null;

  return (
    <div className="mx-auto max-w-2xl">
      <div className="mb-6 flex flex-wrap items-center gap-3">
        <div>
          <h2 className="text-xl font-extrabold tracking-tight">Profile Settings</h2>
          <p className="mt-1 text-muted-foreground">
            Manage your personal information and profile photo.
          </p>
        </div>
        <Badge
          variant="outline"
          className="ml-auto rounded-full border-primary/30 bg-primary/5 text-primary"
        >
          <BadgeCheck className="mr-1 size-3.5" />
          Administrator
        </Badge>
      </div>

      <ProfileForm />
    </div>
  );
}
