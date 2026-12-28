"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { ImageIcon, ShieldCheck, Store, UserRound } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { getErrorMessage } from "@/lib/api";
import { useAuth } from "@/providers/auth-provider";

type RoleChoice = "user" | "seller";

/** Mirrors the server-side password policy (6+ chars, upper + lowercase). */
function validatePassword(password: string): string | null {
  if (password.length < 6) return "Password must be at least 6 characters long.";
  if (!/[A-Z]/.test(password)) return "Password must contain an uppercase letter.";
  if (!/[a-z]/.test(password)) return "Password must contain a lowercase letter.";
  return null;
}

export default function RegisterPage() {
  const router = useRouter();
  const { signUp } = useAuth();

  const [role, setRole] = useState<RoleChoice>("user");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [image, setImage] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  // "/register?role=seller" (e.g. from the home "Start Selling" flow) preselects the seller role.
  useEffect(() => {
    const requested = new URLSearchParams(window.location.search).get("role");
    if (requested === "seller") setRole("seller");
  }, []);

  const trimmedImage = image.trim();
  const imageIsValid = trimmedImage === "" || /^https?:\/\/\S+$/i.test(trimmedImage);
  const imagePreview = imageIsValid ? trimmedImage : "";

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setError(null);

    const passwordError = validatePassword(password);
    if (passwordError) {
      setError(passwordError);
      return;
    }
    if (!imageIsValid) {
      setError("Profile image must be a valid http(s) URL (or leave it blank).");
      return;
    }

    setPending(true);
    try {
      await signUp({
        name: name.trim(),
        email: email.trim(),
        password,
        image: trimmedImage,
        role,
        phone: phone.trim(),
        address: address.trim(),
      });
      // Sellers start as "pending" — the seller dashboard explains the next step.
      router.push(role === "seller" ? "/dashboard/seller" : "/");
      router.refresh();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setPending(false);
    }
  }

  return (
    <main className="brand-glow flex flex-1 items-center justify-center px-4 py-14">
      <Card className="w-full max-w-xl rounded-3xl shadow-xl shadow-primary/5">
        <CardHeader>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">
            Join the community
          </p>
          <CardTitle className="text-2xl font-extrabold sm:text-3xl">Create your account</CardTitle>
          <CardDescription>
            Join Bechedaw to buy from your community or start selling — it takes a minute.
          </CardDescription>
        </CardHeader>

        <form onSubmit={handleSubmit}>
          <CardContent className="space-y-5">
            {error && (
              <p className="rounded-xl border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive">
                {error}
              </p>
            )}

            {/* Role picker */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => setRole("user")}
                aria-pressed={role === "user"}
                className={`rounded-2xl border p-4 text-left transition ${
                  role === "user"
                    ? "border-primary bg-primary/5 ring-2 ring-primary/30"
                    : "border-border hover:border-primary/40"
                }`}
              >
                <UserRound className="size-5 text-primary" />
                <span className="mt-2 block text-sm font-bold">I want to buy</span>
                <span className="mt-1 block text-xs text-muted-foreground">
                  Browse listings and place orders.
                </span>
              </button>

              <button
                type="button"
                onClick={() => setRole("seller")}
                aria-pressed={role === "seller"}
                className={`rounded-2xl border p-4 text-left transition ${
                  role === "seller"
                    ? "border-primary bg-primary/5 ring-2 ring-primary/30"
                    : "border-border hover:border-primary/40"
                }`}
              >
                <Store className="size-5 text-primary" />
                <span className="mt-2 block text-sm font-bold">I want to sell</span>
                <span className="mt-1 block text-xs text-muted-foreground">
                  Admin approval required before listing.
                </span>
              </button>
            </div>

            {role === "seller" && (
              <p className="flex items-start gap-2 rounded-xl bg-secondary/70 px-3 py-2.5 text-xs text-secondary-foreground">
                <ShieldCheck className="mt-0.5 size-4 shrink-0 text-primary" />
                Seller accounts are reviewed by an admin. You can browse and buy right away
                while your seller request is pending.
              </p>
            )}

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2 sm:col-span-2">
                <Label htmlFor="name">Full name</Label>
                <Input
                  id="name"
                  autoComplete="name"
                  placeholder="Your name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  minLength={2}
                  maxLength={80}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  autoComplete="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <Input
                  id="password"
                  type="password"
                  autoComplete="new-password"
                  placeholder="6+ chars, upper + lowercase"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  minLength={6}
                />
              </div>
              <p className="-mt-2 text-xs text-muted-foreground sm:col-span-2">
                Password must be 6+ characters with at least one uppercase and one lowercase
                letter.
              </p>
            </div>

            {/* Profile image */}
            <div className="space-y-2">
              <Label htmlFor="image">Profile image URL (optional)</Label>
              <div className="flex items-center gap-3">
                <Avatar className="size-11 ring-2 ring-primary/15">
                  <AvatarImage src={imagePreview || undefined} alt="Profile preview" />
                  <AvatarFallback className="bg-primary/10 text-primary">
                    <ImageIcon className="size-4" />
                  </AvatarFallback>
                </Avatar>
                <Input
                  id="image"
                  type="url"
                  inputMode="url"
                  placeholder="https://example.com/avatar.jpg"
                  value={image}
                  onChange={(e) => setImage(e.target.value)}
                  aria-invalid={!imageIsValid}
                />
              </div>
              {!imageIsValid ? (
                <p className="text-xs text-destructive">
                  Enter a valid link starting with http:// or https://
                </p>
              ) : (
                <p className="text-xs text-muted-foreground">
                  Paste a link to a square photo — it appears on your profile and reviews. You
                  can add or change it later in Profile Settings.
                </p>
              )}
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="phone">Phone</Label>
                <Input
                  id="phone"
                  type="tel"
                  autoComplete="tel"
                  placeholder="01XXXXXXXXX"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="address">Address</Label>
                <Input
                  id="address"
                  autoComplete="street-address"
                  placeholder="City, area"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                />
              </div>
            </div>
          </CardContent>

          <CardFooter className="mt-2 flex-col gap-3">
            <Button type="submit" className="h-11 w-full rounded-xl" disabled={pending}>
              {pending ? "Creating account…" : "Create account"}
            </Button>
            <p className="text-sm text-muted-foreground">
              Already have an account?{" "}
              <Link href="/login" className="font-semibold text-primary hover:underline">
                Sign in
              </Link>
            </p>
          </CardFooter>
        </form>
      </Card>
    </main>
  );
}
