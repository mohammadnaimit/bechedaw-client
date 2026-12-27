"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  ArrowRight,
  BookOpen,
  Car,
  Home,
  Laptop,
  Shirt,
  Sofa,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import api from "@/lib/api";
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

/** Home-page category grid populated from GET /api/categories?withCount=true. */
export default function CategoryStrip() {
  const [categories, setCategories] = useState<PublicCategory[] | null>(null);

  useEffect(() => {
    let active = true;
    void (async () => {
      try {
        const { data } = await api.get<{ categories: PublicCategory[] }>(
          "/api/categories?withCount=true",
        );
        if (active) setCategories(data.categories);
      } catch {
        if (active) setCategories([]);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  return (
    <section className="mx-auto max-w-6xl px-4 py-4">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold sm:text-3xl">Browse by category</h2>
          <p className="mt-1 text-muted-foreground">
            Six curated categories — find exactly what you need.
          </p>
        </div>
        <Link
          href="/categories"
          className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline"
        >
          All categories <ArrowRight className="size-4" />
        </Link>
      </div>

      {categories === null ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-24 animate-pulse rounded-xl bg-muted" />
          ))}
        </div>
      ) : categories.length === 0 ? (
        <p className="text-sm text-muted-foreground">No categories yet.</p>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((category, index) => {
            const Icon = ICONS[category.name] ?? Home;
            return (
              <Link key={category._id} href={`/listings?categoryId=${category._id}`}>
                <Card className="h-full transition-shadow hover:shadow-md">
                  <CardContent className="flex items-center gap-4 py-1">
                    <div
                      className={`flex size-12 shrink-0 items-center justify-center rounded-lg ${ACCENTS[index % ACCENTS.length]}`}
                    >
                      <Icon className="size-6" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="font-semibold">{category.name}</p>
                      <p className="line-clamp-1 text-sm text-muted-foreground">
                        {category.description || "Explore listings"}
                      </p>
                    </div>
                    <span className="shrink-0 text-sm text-muted-foreground">
                      {category.listingCount ?? 0}
                    </span>
                  </CardContent>
                </Card>
              </Link>
            );
          })}
        </div>
      )}
    </section>
  );
}
