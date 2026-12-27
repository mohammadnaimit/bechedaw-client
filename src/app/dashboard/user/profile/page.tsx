"use client";

import { BadgeCheck } from "lucide-react";
import ProfileForm from "@/components/dashboard/profile-form";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/providers/auth-provider";

const ROLE_LABEL: Record<string, string> = {
  admin: "Administrator",
  seller: "Seller",
  user: "Buyer",
};

export default function ProfilePage() {
  const { user } = useAuth();
  if (!user) return null;

  return (
    <div className="mx-auto max-w-2xl px-4 py-8">
      <div className="mb-6 flex items-center gap-3">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight">Profile Settings</h1>
          <p className="mt-1 text-muted-foreground">
            Manage your personal information and profile photo.
          </p>
        </div>
        <Badge variant="outline" className="ml-auto rounded-full border-primary/30 bg-primary/5 text-primary">
          <BadgeCheck className="mr-1 size-3.5" />
          {ROLE_LABEL[user.role] ?? user.role}
        </Badge>
      </div>

      <ProfileForm showBusiness={user.role === "seller"} />
    </div>
  );
}
