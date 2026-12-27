"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import {
  ArrowRight,
  BookOpen,
  Car,
  Home,
  Laptop,
  RefreshCw,
  Shirt,
  Sofa,
  Tag,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import api, { getErrorMessage } from "@/lib/api";
import type { PublicCategory } from "@/lib/marketplace-types";

const ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  Electronics: Laptop,
  Furniture: Sofa,
  Vehicles: Car,
  Books: BookOpen,
  Fashion: Shirt,
  "Home Appliances": Home,
};

const ACCENTS = [
  "bg-sky-500/10 text-sky-600 dark:text-sky-400",
  "bg-amber-500/10 text-amber-600 dark:text-amber-400",
  "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
  "bg-violet-500/10 text-violet-600 dark:text-violet-400",
  "bg-pink-500/10 text-pink-600 dark:text-pink-400",
  "bg-orange-500/10 text-orange-600 dark:text-orange-400",
];

/** Live category catalogue backed by GET /api/categories?withCount=true. */
export default function CategoriesGrid() {
  const [categories, setCategories] = useState<PublicCategory[] | null>(null);
  const [error, setError] = useState("");
  const [tick, setTick] = useState(0);

  const load = useCallback(async () => {
    setError("");
    try {
      const { data } = await api.get<{ categories: PublicCategory[] }>(
        "/api/categories?withCount=true",
      );
      setCategories(data.categories);
    } catch (err) {
      setError(getErrorMessage(err));
      setCategories([]);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load, tick]);

  if (error) {
    return (
      <div className="rounded-lg border border-destructive/40 bg-destructive/10 p-6 text-center text-sm">
        <p>{error}</p>
        <Button variant="outline" size="sm" className="mt-3" onClick={() => setTick((t) => t + 1)}>
          <RefreshCw className="mr-1 size-3.5" /> Try again
        </Button>
      </div>
    );
  }

  if (categories === null) {
    return (
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="h-56 animate-pulse rounded-xl bg-muted" />
        ))}
      </div>
    );
  }

  if (categories.length === 0) {
    return (
      <div className="rounded-xl border border-dashed p-12 text-center">
        <Tag className="mx-auto size-9 text-muted-foreground" />
        <p className="mt-3 font-medium">No categories yet</p>
        <p className="mt-1 text-sm text-muted-foreground">
          Categories will appear here as soon as an admin adds them.
        </p>
        <Button asChild className="mt-4">
          <Link href="/listings">Browse all listings</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {categories.map((category, index) => {
        const Icon = ICONS[category.name] ?? Tag;
        const count = category.listingCount ?? 0;
        return (
          <Card key={category._id} className="group flex flex-col transition-shadow hover:shadow-md">
            <CardContent className="flex flex-1 flex-col gap-3">
              <div className="flex items-start justify-between gap-3">
                <div
                  className={`flex size-12 shrink-0 items-center justify-center rounded-lg ${ACCENTS[index % ACCENTS.length]}`}
                >
                  <Icon className="size-6" />
                </div>
                <span className="rounded-full bg-muted px-2.5 py-1 text-xs font-medium text-muted-foreground">
                  {count} listing{count === 1 ? "" : "s"}
                </span>
              </div>

              <div className="flex-1">
                <h2 className="text-lg font-semibold">{category.name}</h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  {category.description || "Explore listings in this category."}
                </p>
              </div>

              <Button asChild variant="outline" className="w-full">
                <Link href={`/listings?categoryId=${category._id}`}>
                  Browse {category.name}
                  <ArrowRight className="ml-1 size-4 transition-transform group-hover:translate-x-0.5" />
                </Link>
              </Button>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
