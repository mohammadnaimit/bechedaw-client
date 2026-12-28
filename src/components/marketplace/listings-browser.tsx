"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { PackageSearch, RotateCcw, Search, SlidersHorizontal } from "lucide-react";
import ListingCard from "@/components/marketplace/listing-card";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import api, { getErrorMessage } from "@/lib/api";
import {
  CONDITION_OPTIONS,
  SORT_OPTIONS,
  type ListingsPagination,
  type PublicCategory,
  type PublicListing,
} from "@/lib/marketplace-types";

const PAGE_SIZE = 12;

const EMPTY_FORM = {
  q: "",
  categoryId: "",
  condition: "",
  location: "",
  minPrice: "",
  maxPrice: "",
};

type FilterForm = typeof EMPTY_FORM;

function readFormFromParams(params: URLSearchParams): FilterForm {
  return {
    q: params.get("q") ?? "",
    categoryId: params.get("categoryId") ?? "",
    condition: params.get("condition") ?? "",
    location: params.get("location") ?? "",
    minPrice: params.get("minPrice") ?? "",
    maxPrice: params.get("maxPrice") ?? "",
  };
}

/** Page numbers to render: up to 5 around the current page. */
function pageWindow(current: number, total: number): number[] {
  const size = Math.min(5, total);
  const start = Math.max(1, Math.min(current - 2, total - size + 1));
  return Array.from({ length: size }, (_, i) => start + i);
}

/**
 * Challenge 2 UI: every filter, the sort order and the page number live in
 * the URL query string and are sent to GET /api/listings for server-side
 * searching, filtering, sorting and pagination.
 */
export default function ListingsBrowser() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const paramsKey = searchParams.toString();

  const [form, setForm] = useState<FilterForm>(() =>
    readFormFromParams(new URLSearchParams(paramsKey)),
  );
  const [listings, setListings] = useState<PublicListing[]>([]);
  const [pagination, setPagination] = useState<ListingsPagination>({
    total: 0,
    page: 1,
    limit: PAGE_SIZE,
    pages: 1,
  });
  const [categories, setCategories] = useState<PublicCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  /** Bumped on every navigation so re-submitting the same URL refetches. */
  const [refetchTick, setRefetchTick] = useState(0);
  // Mobile: filters live behind a toggle so listings are visible immediately.
  const [filtersOpen, setFiltersOpen] = useState(false);

  // Keep the form inputs in sync with the URL (back/forward, header search).
  useEffect(() => {
    setForm(readFormFromParams(new URLSearchParams(paramsKey)));
  }, [paramsKey]);

  // Load categories once for the dropdown.
  useEffect(() => {
    let active = true;
    void (async () => {
      try {
        const { data } = await api.get<{ categories: PublicCategory[] }>("/api/categories");
        if (active) setCategories(data.categories);
      } catch {
        /* the filter still works without category options */
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  // Fetch listings whenever the URL query changes.
  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");
    void (async () => {
      try {
        const query = new URLSearchParams(paramsKey);
        query.set("limit", String(PAGE_SIZE));
        const { data } = await api.get<{
          listings: PublicListing[];
          pagination: ListingsPagination;
        }>(`/api/listings?${query.toString()}`);
        if (!active) return;
        setListings(data.listings);
        setPagination(data.pagination);
      } catch (err) {
        if (active) setError(getErrorMessage(err));
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [paramsKey, refetchTick]);

  /** Merge changes into the URL query, resetting to page 1 unless paging. */
  const updateParams = useCallback(
    (patch: Record<string, string>) => {
      const next = new URLSearchParams(searchParams.toString());
      for (const [key, value] of Object.entries(patch)) {
        if (value.trim()) next.set(key, value.trim());
        else next.delete(key);
      }
      if (!("page" in patch)) next.delete("page");
      const qs = next.toString();
      const target = qs ? `/listings?${qs}` : "/listings";
      if (qs === paramsKey) {
        setRefetchTick((t) => t + 1);
      } else {
        router.push(target, { scroll: false });
      }
    },
    [router, searchParams, paramsKey],
  );

  function applyFilters(event: FormEvent) {
    event.preventDefault();
    updateParams({ ...form });
    setFiltersOpen(false);
  }

  function clearAll() {
    setForm({ ...EMPTY_FORM });
    if (paramsKey) router.push("/listings", { scroll: false });
    else setRefetchTick((t) => t + 1);
  }

  const activeSort = searchParams.get("sort") || "newest";
  const hasActiveFilters = Array.from(searchParams.keys()).some((k) => k !== "sort");

  const from = pagination.total === 0 ? 0 : (pagination.page - 1) * pagination.limit + 1;
  const to = Math.min(pagination.page * pagination.limit, pagination.total);

  return (
    <div className="grid gap-6 lg:grid-cols-[270px_1fr]">
      {/* Filters — collapsed behind a toggle below lg */}
      <Card
        className={`h-fit lg:sticky lg:top-20 ${filtersOpen ? "block" : "hidden lg:block"}`}
      >
        <CardHeader className="flex-row items-center justify-between space-y-0">
          <CardTitle className="flex items-center gap-2 text-base">
            <SlidersHorizontal className="size-4" /> Filters
          </CardTitle>
          {hasActiveFilters && (
            <Button variant="ghost" size="sm" onClick={clearAll}>
              <RotateCcw className="mr-1 size-3.5" /> Clear
            </Button>
          )}
        </CardHeader>
        <CardContent>
          <form onSubmit={applyFilters} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="f-q">Keyword</Label>
              <Input
                id="f-q"
                value={form.q}
                onChange={(e) => setForm({ ...form, q: e.target.value })}
                placeholder="Search title or description"
              />
            </div>

            <div className="space-y-2">
              <Label>Category</Label>
              <Select
                value={form.categoryId || "all"}
                onValueChange={(v) => {
                  const categoryId = v === "all" ? "" : v;
                  setForm((f) => ({ ...f, categoryId }));
                  updateParams({ categoryId });
                }}
              >
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="All categories" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All categories</SelectItem>
                  {categories.map((c) => (
                    <SelectItem key={c._id} value={c._id}>
                      {c.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Condition</Label>
              <Select
                value={form.condition || "all"}
                onValueChange={(v) => {
                  const condition = v === "all" ? "" : v;
                  setForm((f) => ({ ...f, condition }));
                  updateParams({ condition });
                }}
              >
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Any condition" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Any condition</SelectItem>
                  {CONDITION_OPTIONS.map((c) => (
                    <SelectItem key={c} value={c}>
                      {c}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="f-loc">Location</Label>
              <Input
                id="f-loc"
                value={form.location}
                onChange={(e) => setForm({ ...form, location: e.target.value })}
                placeholder="e.g. Dhaka"
              />
            </div>

            <div className="space-y-2">
              <Label>Price range (Tk)</Label>
              <div className="grid grid-cols-2 gap-2">
                <Input
                  type="number"
                  min={0}
                  inputMode="numeric"
                  value={form.minPrice}
                  onChange={(e) => setForm({ ...form, minPrice: e.target.value })}
                  placeholder="Min"
                  aria-label="Minimum price"
                />
                <Input
                  type="number"
                  min={0}
                  inputMode="numeric"
                  value={form.maxPrice}
                  onChange={(e) => setForm({ ...form, maxPrice: e.target.value })}
                  placeholder="Max"
                  aria-label="Maximum price"
                />
              </div>
            </div>

            <Button type="submit" className="w-full">
              <Search className="mr-1 size-4" /> Apply filters
            </Button>
          </form>
        </CardContent>
      </Card>

      {/* Results */}
      <div className="min-w-0">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3">
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="lg:hidden"
              aria-expanded={filtersOpen}
              onClick={() => setFiltersOpen((open) => !open)}
            >
              <SlidersHorizontal className="mr-1.5 size-4" />
              Filters
              {hasActiveFilters && <span className="ml-1.5 size-1.5 rounded-full bg-primary" />}
            </Button>
            <p className="text-sm text-muted-foreground">
              {loading ? (
                "Searching listings…"
              ) : pagination.total === 0 ? (
                "No listings found"
              ) : (
                <>
                  Showing <span className="font-medium text-foreground">{from}</span>–
                  <span className="font-medium text-foreground">{to}</span> of{" "}
                  <span className="font-medium text-foreground">{pagination.total}</span> listing
                  {pagination.total === 1 ? "" : "s"}
                </>
              )}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <Label htmlFor="sort" className="text-sm text-muted-foreground">
              Sort
            </Label>
            <Select
              value={SORT_OPTIONS.some((o) => o.value === activeSort) ? activeSort : "newest"}
              onValueChange={(v) => updateParams({ sort: v === "newest" ? "" : v })}
            >
              <SelectTrigger id="sort" className="w-36 sm:w-44">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {SORT_OPTIONS.map((o) => (
                  <SelectItem key={o.value} value={o.value}>
                    {o.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        {error ? (
          <div className="rounded-lg border border-destructive/40 bg-destructive/10 p-4 text-sm">
            {error}
          </div>
        ) : loading ? (
          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="h-80 animate-pulse rounded-xl bg-muted" />
            ))}
          </div>
        ) : listings.length === 0 ? (
          <div className="rounded-xl border border-dashed p-12 text-center">
            <PackageSearch className="mx-auto size-9 text-muted-foreground" />
            <p className="mt-3 font-medium">No listings match your search</p>
            <p className="mt-1 text-sm text-muted-foreground">
              Try a different keyword, widen the price range or clear the filters.
            </p>
            {hasActiveFilters && (
              <Button variant="outline" className="mt-4" onClick={clearAll}>
                Clear all filters
              </Button>
            )}
          </div>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {listings.map((listing) => (
              <ListingCard key={listing._id} listing={listing} />
            ))}
          </div>
        )}

        {/* Pagination */}
        {!loading && !error && pagination.pages > 1 && (
          <nav
            aria-label="Pagination"
            className="mt-8 flex flex-wrap items-center justify-center gap-1.5"
          >
            <Button
              variant="outline"
              size="sm"
              disabled={pagination.page <= 1}
              onClick={() => updateParams({ page: String(pagination.page - 1) })}
            >
              Previous
            </Button>
            {pageWindow(pagination.page, pagination.pages).map((n) => (
              <Button
                key={n}
                size="sm"
                variant={n === pagination.page ? "default" : "outline"}
                onClick={() => updateParams({ page: String(n) })}
                aria-current={n === pagination.page ? "page" : undefined}
              >
                {n}
              </Button>
            ))}
            <Button
              variant="outline"
              size="sm"
              disabled={pagination.page >= pagination.pages}
              onClick={() => updateParams({ page: String(pagination.page + 1) })}
            >
              Next
            </Button>
          </nav>
        )}
      </div>
    </div>
  );
}
