"use client";

import { useCallback, useEffect, useState } from "react";
import { Eye, Pencil, Plus, Star, Trash2 } from "lucide-react";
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
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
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
import { formatTaka } from "@/lib/dashboard-types";
import {
  LISTING_CONDITIONS,
  statusBadgeClass,
  type CategoryOption,
  type SellerListing,
} from "@/lib/seller-types";

const STATUS_FILTERS = ["all", "pending", "approved", "rejected", "sold"];

const EMPTY_FORM = {
  title: "",
  description: "",
  price: "",
  categoryId: "",
  condition: "used",
  location: "",
  images: "",
};

export default function MyListingsPage() {
  const [listings, setListings] = useState<SellerListing[]>([]);
  const [categories, setCategories] = useState<CategoryOption[]>([]);
  const [filter, setFilter] = useState("all");
  const [loading, setLoading] = useState(true);

  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<SellerListing | null>(null);
  const [form, setForm] = useState({ ...EMPTY_FORM });
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState("");

  const load = useCallback(async () => {
    try {
      const query = filter === "all" ? "" : `?status=${filter}`;
      const { data } = await api.get<{ listings: SellerListing[] }>(`/api/listings/mine${query}`);
      setListings(data.listings);
    } catch (err) {
      toast.error("Could not load listings", { description: getErrorMessage(err) });
    } finally {
      setLoading(false);
    }
  }, [filter]);

  useEffect(() => {
    void load();
  }, [load]);

  useEffect(() => {
    void (async () => {
      try {
        const { data } = await api.get<{ categories: CategoryOption[] }>("/api/categories");
        setCategories(data.categories);
      } catch {
        /* categories are optional for viewing */
      }
    })();
  }, []);

  function openCreate() {
    setEditing(null);
    setForm({ ...EMPTY_FORM });
    setOpen(true);
  }

  function openEdit(listing: SellerListing) {
    setEditing(listing);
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
    setOpen(true);
  }

  async function save() {
    const payload = {
      title: form.title.trim(),
      description: form.description.trim(),
      price: Number(form.price),
      categoryId: form.categoryId,
      condition: form.condition,
      location: form.location.trim(),
      images: form.images
        .split("\n")
        .map((u) => u.trim())
        .filter(Boolean),
    };

    if (payload.images.length === 0) {
      toast.error("Add at least one image URL (one per line).");
      return;
    }

    setSaving(true);
    try {
      if (editing) {
        await api.patch(`/api/listings/${editing._id}`, payload);
        toast.success("Listing updated");
      } else {
        await api.post("/api/listings", payload);
        toast.success("Listing submitted", {
          description: "An admin will review it shortly.",
        });
      }
      setOpen(false);
      await load();
    } catch (err) {
      toast.error("Could not save listing", { description: getErrorMessage(err) });
    } finally {
      setSaving(false);
    }
  }

  async function remove(listing: SellerListing) {
    if (!window.confirm(`Delete "${listing.title}"? Order history stays intact.`)) return;
    setDeletingId(listing._id);
    try {
      await api.delete(`/api/listings/${listing._id}`);
      toast.success("Listing deleted");
      await load();
    } catch (err) {
      toast.error("Could not delete listing", { description: getErrorMessage(err) });
    } finally {
      setDeletingId("");
    }
  }

  return (
    <RequireAuth roles={["seller"]}>
      <div className="mx-auto max-w-6xl px-4 py-8">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">My Listings</h1>
            <p className="mt-1 text-muted-foreground">
              Create, edit and track your products through moderation.
            </p>
          </div>
          <Button onClick={openCreate}>
            <Plus className="mr-1 size-4" /> New listing
          </Button>
        </div>

        <div className="mb-4 flex flex-wrap gap-2">
          {STATUS_FILTERS.map((f) => (
            <Button
              key={f}
              size="sm"
              variant={filter === f ? "default" : "outline"}
              onClick={() => setFilter(f)}
            >
              {f}
            </Button>
          ))}
        </div>

        {loading ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="h-56 animate-pulse rounded-xl bg-muted" />
            ))}
          </div>
        ) : listings.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center text-sm text-muted-foreground">
              No {filter === "all" ? "" : filter} listings.{" "}
              <button onClick={openCreate} className="text-primary underline-offset-4 hover:underline">
                Create your first listing
              </button>
              .
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {listings.map((listing) => (
              <Card key={listing._id} className="flex flex-col overflow-hidden">
                <div className="relative aspect-[4/3] bg-muted">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={listing.images[0] || "/next.svg"}
                    alt=""
                    className="size-full object-cover"
                  />
                  <Badge variant="outline" className={`absolute left-2 top-2 ${statusBadgeClass(listing.status)}`}>
                    {listing.status}
                  </Badge>
                  {listing.isFeatured && (
                    <Badge className="absolute right-2 top-2 bg-primary">
                      <Star className="mr-0.5 size-3" /> Featured
                    </Badge>
                  )}
                </div>
                <CardContent className="flex flex-1 flex-col gap-2 p-4">
                  <p className="line-clamp-2 font-medium leading-snug">{listing.title}</p>
                  <div className="flex items-center justify-between text-sm text-muted-foreground">
                    <span className="font-semibold text-foreground">
                      {formatTaka(listing.price)}
                    </span>
                    <span className="flex items-center gap-1">
                      <Eye className="size-3.5" /> {listing.views}
                    </span>
                  </div>
                  <div className="mt-auto flex gap-2 pt-2">
                    <Button size="sm" variant="outline" className="flex-1" onClick={() => openEdit(listing)}>
                      <Pencil className="mr-1 size-4" /> Edit
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      className="text-destructive"
                      onClick={() => void remove(listing)}
                      disabled={deletingId === listing._id}
                    >
                      <Trash2 className="size-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* Create / edit dialog */}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-xl">
          <DialogHeader>
            <DialogTitle>{editing ? "Edit listing" : "New listing"}</DialogTitle>
            <DialogDescription>
              {editing
                ? "Update the details, price or photos of this listing."
                : "New listings are reviewed by an admin before going live."}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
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
                rows={4}
                minLength={20}
                maxLength={4000}
                placeholder="Condition, accessories, reason for selling…"
                required
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="l-price">Price (Tk)</Label>
                <Input
                  id="l-price"
                  type="number"
                  min={1}
                  value={form.price}
                  onChange={(e) => setForm({ ...form, price: e.target.value })}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label>Condition</Label>
                <Select
                  value={form.condition}
                  onValueChange={(v) => setForm({ ...form, condition: v })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {LISTING_CONDITIONS.map((c) => (
                      <SelectItem key={c} value={c}>
                        {c}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label>Category</Label>
                <Select
                  value={form.categoryId}
                  onValueChange={(v) => setForm({ ...form, categoryId: v })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select a category" />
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
              <div className="space-y-2">
                <Label htmlFor="l-loc">Location</Label>
                <Input
                  id="l-loc"
                  value={form.location}
                  onChange={(e) => setForm({ ...form, location: e.target.value })}
                  placeholder="e.g. Dhaka"
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="l-img">Image URLs (one per line, max 8)</Label>
              <Textarea
                id="l-img"
                value={form.images}
                onChange={(e) => setForm({ ...form, images: e.target.value })}
                rows={3}
                placeholder={"https://example.com/photo1.jpg\nhttps://example.com/photo2.jpg"}
              />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button onClick={() => void save()} disabled={saving}>
              {saving ? "Saving…" : editing ? "Save changes" : "Submit listing"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </RequireAuth>
  );
}
