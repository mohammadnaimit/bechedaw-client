"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  ArrowLeft,
  CheckCircle2,
  ImageIcon,
  RefreshCw,
  Save,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { toast } from "sonner";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import api, { getErrorMessage } from "@/lib/api";
import {
  LISTING_CONDITIONS,
  type CategoryOption,
  type SellerListing,
} from "@/lib/seller-types";

const EMPTY_FORM = {
  title: "",
  description: "",
  price: "",
  categoryId: "",
  condition: "used",
  location: "",
  images: "",
};

const TIPS = [
  "Use a clear, specific title (brand + model + key detail).",
  "Mention condition, accessories and reason for selling.",
  "Paste direct image links (https://…) — one per line, up to 8.",
  "New and edited listings are reviewed by an admin before going live.",
];

/**
 * Shared create/edit listing form. In edit mode it loads the listing through
 * GET /api/listings/:id and saves with PATCH /api/listings/:id; in create
 * mode it submits to POST /api/listings.
 */
export default function ListingForm({
  mode,
  listingId,
}: {
  mode: "create" | "edit";
  listingId?: string;
}) {
  const router = useRouter();
  const [categories, setCategories] = useState<CategoryOption[]>([]);
  const [form, setForm] = useState({ ...EMPTY_FORM });
  const [loading, setLoading] = useState(mode === "edit");
  const [loadError, setLoadError] = useState("");
  const [tick, setTick] = useState(0);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let active = true;
    void (async () => {
      try {
        const { data } = await api.get<{ categories: CategoryOption[] }>("/api/categories");
        if (active) setCategories(data.categories);
      } catch {
        /* the select simply stays empty; submit validates the category */
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (mode !== "edit" || !listingId) return;
    let active = true;
    setLoading(true);
    setLoadError("");
    void (async () => {
      try {
        const { data } = await api.get<{ listing: SellerListing }>(`/api/listings/${listingId}`);
        if (!active) return;
        const listing = data.listing;
        setForm({
          title: listing.title,
          description: listing.description,
          price: String(listing.price),
          categoryId:
            typeof listing.categoryId === "object" ? listing.categoryId._id : listing.categoryId,
          condition: listing.condition,
          location: listing.location,
          images: listing.images.join("\n"),
        });
      } catch (err) {
        if (active) setLoadError(getErrorMessage(err));
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [mode, listingId, tick]);

  const imageUrls = form.images
    .split("\n")
    .map((u) => u.trim())
    .filter(Boolean);
  const validImages = imageUrls.filter((u) => /^https?:\/\/\S+$/i.test(u));

  async function save(event: React.FormEvent) {
    event.preventDefault();
    if (!form.categoryId) {
      toast.error("Please choose a category.");
      return;
    }
    if (validImages.length === 0) {
      toast.error("Add at least one valid image URL (starting with http:// or https://).");
      return;
    }
    if (imageUrls.length > 8) {
      toast.error("Please add at most 8 image URLs.");
      return;
    }

    const payload = {
      title: form.title.trim(),
      description: form.description.trim(),
      price: Number(form.price),
      categoryId: form.categoryId,
      condition: form.condition,
      location: form.location.trim(),
      images: validImages,
    };

    setSaving(true);
    try {
      if (mode === "edit" && listingId) {
        await api.patch(`/api/listings/${listingId}`, payload);
        toast.success("Listing updated", { description: "Changes were saved." });
      } else {
        await api.post("/api/listings", payload);
        toast.success("Listing submitted", {
          description: "An admin will review it shortly.",
        });
      }
      router.push("/dashboard/seller/listings");
      router.refresh();
    } catch (err) {
      toast.error("Could not save listing", { description: getErrorMessage(err) });
    } finally {
      setSaving(false);
    }
  }

  const backLink = (
    <Link
      href="/dashboard/seller/listings"
      className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-foreground"
    >
      <ArrowLeft className="size-4" /> Back to my listings
    </Link>
  );

  if (loading) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-8">
        <div className="h-5 w-40 animate-pulse rounded bg-muted" />
        <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
          <div className="h-[520px] animate-pulse rounded-2xl bg-muted" />
          <div className="h-72 animate-pulse rounded-2xl bg-muted" />
        </div>
      </div>
    );
  }

  if (loadError) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center">
        <h1 className="text-2xl font-bold">Could not load this listing</h1>
        <p className="mt-2 text-sm text-muted-foreground">{loadError}</p>
        <div className="mt-6 flex justify-center gap-3">
          <Button variant="outline" onClick={() => setTick((t) => t + 1)}>
            <RefreshCw className="mr-1 size-4" /> Try again
          </Button>
          <Button asChild>
            <Link href="/dashboard/seller/listings">Back to my listings</Link>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <div className="mb-6">{backLink}</div>

      <div className="mb-6">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">
          {mode === "edit" ? "Edit listing" : "New listing"}
        </p>
        <h1 className="mt-1 text-2xl font-extrabold tracking-tight sm:text-3xl">
          {mode === "edit" ? "Update your listing" : "List an item for sale"}
        </h1>
        <p className="mt-1 text-muted-foreground">
          {mode === "edit"
            ? "Change the details, price or photos. Updates are visible immediately."
            : "New listings are reviewed by an admin before going live on the marketplace."}
        </p>
      </div>

      <form onSubmit={save} className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
        {/* Main fields */}
        <div className="space-y-6">
          <Card className="rounded-2xl">
            <CardHeader className="pb-4">
              <CardTitle className="text-base">Item details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-5">
              <div className="space-y-2">
                <Label htmlFor="l-title">Title</Label>
                <Input
                  id="l-title"
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  minLength={5}
                  maxLength={140}
                  placeholder="e.g. Used Canon EOS 200D Camera"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="l-desc">Description</Label>
                <Textarea
                  id="l-desc"
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  rows={5}
                  minLength={20}
                  maxLength={4000}
                  placeholder="Condition, accessories included, reason for selling…"
                  required
                />
                <p className="text-xs text-muted-foreground">
                  {form.description.trim().length}/4000 characters (minimum 20)
                </p>
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <div className="space-y-2">
                  <Label htmlFor="l-price">Price (Tk)</Label>
                  <Input
                    id="l-price"
                    type="number"
                    min={1}
                    step="1"
                    value={form.price}
                    onChange={(e) => setForm({ ...form, price: e.target.value })}
                    placeholder="e.g. 28500"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label>Condition</Label>
                  <Select
                    value={form.condition}
                    onValueChange={(v) => setForm({ ...form, condition: v })}
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {LISTING_CONDITIONS.map((c) => (
                        <SelectItem key={c} value={c} className="capitalize">
                          {c.replace("-", " ")}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Category</Label>
                  <Select
                    value={form.categoryId}
                    onValueChange={(v) => setForm({ ...form, categoryId: v })}
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Select" />
                    </SelectTrigger>
                    <SelectContent>
                      {categories.map((c) => (
                        <SelectItem key={c._id} value={c._id}>
                          {c.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="l-loc">Location</Label>
                <Input
                  id="l-loc"
                  value={form.location}
                  onChange={(e) => setForm({ ...form, location: e.target.value })}
                  placeholder="e.g. Dhanmondi, Dhaka"
                  required
                />
              </div>
            </CardContent>
          </Card>

          <Card className="rounded-2xl">
            <CardHeader className="pb-4">
              <CardTitle className="flex items-center gap-2 text-base">
                <ImageIcon className="size-4 text-primary" /> Photos
              </CardTitle>
              <CardDescription>
                Paste image URLs, one per line (max 8). The first image is used as the cover.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <Textarea
                id="l-img"
                aria-label="Image URLs"
                value={form.images}
                onChange={(e) => setForm({ ...form, images: e.target.value })}
                rows={4}
                placeholder={"https://example.com/photo1.jpg\nhttps://example.com/photo2.jpg"}
              />
              <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                <span
                  className={`rounded-full px-2.5 py-1 font-medium ${
                    validImages.length > 0
                      ? "bg-emerald-500/10 text-emerald-700"
                      : "bg-amber-500/10 text-amber-700"
                  }`}
                >
                  {validImages.length} valid image{validImages.length === 1 ? "" : "s"}
                </span>
                {imageUrls.length > validImages.length && (
                  <span className="rounded-full bg-destructive/10 px-2.5 py-1 font-medium text-destructive">
                    {imageUrls.length - validImages.length} link(s) will be ignored (must start
                    with http)
                  </span>
                )}
              </div>
              {validImages.length > 0 && (
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                  {validImages.slice(0, 8).map((src, index) => (
                    <div
                      key={`${src}-${index}`}
                      className="relative aspect-square overflow-hidden rounded-xl bg-muted"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={src} alt={`Preview ${index + 1}`} className="size-full object-cover" />
                      {index === 0 && (
                        <span className="absolute left-1.5 top-1.5 rounded-full bg-foreground/80 px-2 py-0.5 text-[10px] font-semibold text-background">
                          Cover
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Sidebar */}
        <aside className="space-y-6 lg:sticky lg:top-24">
          <Card className="rounded-2xl">
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-base">
                <Sparkles className="size-4 text-saffron" /> Tips for quick approval
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2.5 text-sm text-muted-foreground">
                {TIPS.map((tip) => (
                  <li key={tip} className="flex gap-2">
                    <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-primary" />
                    {tip}
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>

          <Card className="rounded-2xl border-primary/20 bg-secondary/40">
            <CardContent className="space-y-3 p-5 text-sm">
              <p className="flex items-center gap-2 font-semibold">
                <ShieldCheck className="size-4 text-primary" /> Buyer protection
              </p>
              <p className="text-muted-foreground">
                Buyers pay through Stripe Checkout. Once payment is confirmed you ship the item,
                and the buyer confirms delivery before leaving a review.
              </p>
            </CardContent>
          </Card>

          <div className="flex flex-col gap-2">
            <Button type="submit" size="lg" className="h-11 w-full rounded-xl" disabled={saving}>
              {mode === "edit" ? (
                <Save className="size-4" />
              ) : (
                <Sparkles className="size-4" />
              )}
              {saving ? "Saving…" : mode === "edit" ? "Save changes" : "Submit listing"}
            </Button>
            <Button asChild variant="outline" className="w-full rounded-xl">
              <Link href="/dashboard/seller/listings">Cancel</Link>
            </Button>
          </div>
        </aside>
      </form>
    </div>
  );
}
