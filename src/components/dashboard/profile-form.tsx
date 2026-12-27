"use client";

import { useEffect, useState } from "react";
import { ImageIcon, Save, Store } from "lucide-react";
import { toast } from "sonner";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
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

function initials(name: string) {
  return name
    .split(" ")
    .map((part) => part[0])
    .filter(Boolean)
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

/**
 * Shared account settings form (buyer profile + seller business profile).
 * Saves through PATCH /api/users/me, then refreshes the auth context so the
 * header avatar/name update immediately.
 */
export default function ProfileForm({
  showBusiness = false,
  title = "Account details",
  description,
}: {
  /** Show the business name/description section (seller storefront info). */
  showBusiness?: boolean;
  title?: string;
  description?: string;
}) {
  const { user, refresh } = useAuth();
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [image, setImage] = useState("");
  const [businessName, setBusinessName] = useState("");
  const [businessDescription, setBusinessDescription] = useState("");
  const [saving, setSaving] = useState(false);

  // Hydrate the form once the auth provider resolves the profile.
  useEffect(() => {
    if (!user) return;
    setName(user.name ?? "");
    setPhone(user.phone ?? "");
    setAddress(user.address ?? "");
    setImage(user.image ?? "");
    setBusinessName(user.businessName ?? "");
    setBusinessDescription(user.businessDescription ?? "");
  }, [user]);

  const trimmedImage = image.trim();
  const imageIsValid = trimmedImage === "" || /^https?:\/\/\S+$/i.test(trimmedImage);

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (!imageIsValid) {
      toast.error("Profile image must be a valid http(s) URL (or leave it blank).");
      return;
    }
    setSaving(true);
    try {
      const payload: Record<string, string> = { name, phone, address, image: trimmedImage };
      if (showBusiness) {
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
    <Card className="rounded-2xl">
      <CardHeader>
        <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-primary">
          <ImageIcon className="size-3.5" /> Public profile
        </div>
        <CardTitle className="text-xl">{title}</CardTitle>
        <CardDescription>
          {description ??
            `Your email (${user.email}) is used for sign-in and cannot be changed here.`}
        </CardDescription>
      </CardHeader>

      <form onSubmit={handleSubmit}>
        <CardContent className="space-y-5">
          {/* Profile image */}
          <div className="space-y-2">
            <Label htmlFor="profile-image">Profile image URL</Label>
            <div className="flex items-center gap-3">
              <Avatar className="size-12 ring-2 ring-primary/15">
                <AvatarImage src={imageIsValid ? trimmedImage || undefined : undefined} alt={name} />
                <AvatarFallback className="bg-primary/10 font-semibold text-primary">
                  {initials(name || user.name)}
                </AvatarFallback>
              </Avatar>
              <Input
                id="profile-image"
                type="url"
                inputMode="url"
                value={image}
                onChange={(e) => setImage(e.target.value)}
                placeholder="https://example.com/avatar.jpg"
                aria-invalid={!imageIsValid}
              />
            </div>
            {!imageIsValid && (
              <p className="text-xs text-destructive">
                Enter a valid link starting with http:// or https:// (or leave it blank).
              </p>
            )}
          </div>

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

          {showBusiness && (
            <>
              <div className="flex items-center gap-2 border-t pt-5 text-sm font-semibold">
                <Store className="size-4 text-primary" /> Business profile
              </div>
              <div className="space-y-2">
                <Label htmlFor="businessName">Business name</Label>
                <Input
                  id="businessName"
                  value={businessName}
                  onChange={(e) => setBusinessName(e.target.value)}
                  maxLength={80}
                  placeholder="e.g. Dhaka Gadget Hub"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="businessDescription">Business description</Label>
                <Textarea
                  id="businessDescription"
                  value={businessDescription}
                  onChange={(e) => setBusinessDescription(e.target.value)}
                  rows={4}
                  maxLength={2000}
                  placeholder="What do you sell? How do you deliver? Shown on your public seller card."
                />
              </div>
            </>
          )}

          <div className="flex justify-end border-t pt-4">
            <Button type="submit" disabled={saving} className="rounded-full px-5">
              <Save className="size-4" />
              {saving ? "Saving…" : "Save changes"}
            </Button>
          </div>
        </CardContent>
      </form>
    </Card>
  );
}
