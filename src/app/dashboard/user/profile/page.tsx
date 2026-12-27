"use client";

import { useEffect, useState } from "react";
import { Save, Store } from "lucide-react";
import { toast } from "sonner";
import RequireAuth from "@/components/auth/require-auth";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import api, { getErrorMessage } from "@/lib/api";
import { useAuth } from "@/providers/auth-provider";

const ROLE_LABEL: Record<string, string> = {
  admin: "Administrator",
  seller: "Seller",
  user: "Buyer",
};

export default function ProfilePage() {
  const { user, refresh } = useAuth();
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [businessName, setBusinessName] = useState("");
  const [businessDescription, setBusinessDescription] = useState("");
  const [saving, setSaving] = useState(false);

  // Hydrate the form once the auth provider resolves the profile.
  useEffect(() => {
    if (!user) return;
    setName(user.name ?? "");
    setPhone(user.phone ?? "");
    setAddress(user.address ?? "");
    setBusinessName(user.businessName ?? "");
    setBusinessDescription(user.businessDescription ?? "");
  }, [user]);

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setSaving(true);
    try {
      const payload: Record<string, string> = { name, phone, address };
      // Business fields only make sense for sellers.
      if (user?.role === "seller") {
        payload.businessName = businessName;
        payload.businessDescription = businessDescription;
      }
      await api.patch("/api/users/me", payload);
      await refresh(); // sync the header + local state
      toast.success("Profile updated");
    } catch (err) {
      toast.error("Could not save profile", { description: getErrorMessage(err) });
    } finally {
      setSaving(false);
    }
  }

  if (!user) return null;

  return (
    <RequireAuth>
      <div className="mx-auto max-w-2xl px-4 py-8">
        <div className="mb-6 flex items-center gap-3">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Profile</h1>
            <p className="mt-1 text-muted-foreground">Manage your personal information.</p>
          </div>
          <Badge variant="outline" className="ml-auto">
            {ROLE_LABEL[user.role] ?? user.role}
          </Badge>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Account details</CardTitle>
            <CardDescription>
              Your email ({user.email}) is used for sign-in and cannot be changed here.
            </CardDescription>
          </CardHeader>

          <form onSubmit={handleSubmit}>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="name">Full name</Label>
                <Input
                  id="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  minLength={2}
                  maxLength={80}
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="phone">Phone</Label>
                  <Input
                    id="phone"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    maxLength={30}
                    placeholder="+880 1XXX-XXXXXX"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="address">Address</Label>
                  <Input
                    id="address"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    maxLength={300}
                    placeholder="Area, city"
                  />
                </div>
              </div>

              {user.role === "seller" && (
                <>
                  <div className="flex items-center gap-2 border-t pt-4 text-sm font-medium">
                    <Store className="size-4 text-primary" /> Business profile
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="businessName">Business name</Label>
                    <Input
                      id="businessName"
                      value={businessName}
                      onChange={(e) => setBusinessName(e.target.value)}
                      maxLength={80}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="businessDescription">Business description</Label>
                    <Textarea
                      id="businessDescription"
                      value={businessDescription}
                      onChange={(e) => setBusinessDescription(e.target.value)}
                      rows={3}
                      maxLength={2000}
                    />
                  </div>
                </>
              )}

              <div className="flex justify-end pt-2">
                <Button type="submit" disabled={saving}>
                  <Save className="mr-1 size-4" />
                  {saving ? "Saving…" : "Save changes"}
                </Button>
              </div>
            </CardContent>
          </form>
        </Card>
      </div>
    </RequireAuth>
  );
}
