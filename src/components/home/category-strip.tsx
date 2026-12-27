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
    <section className="mx-auto max-w-6xl px-4 py-12 sm:py-16">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="mb-1 text-sm font-semibold uppercase tracking-[0.16em] text-primary">
            Explore the marketplace
          </p>
          <h2 className="text-3xl font-extrabold sm:text-4xl">
            Browse by <span className="font-serif font-normal italic text-primary">category</span>
          </h2>
          <p className="mt-2 text-muted-foreground">
            Six curated categories — find exactly what you need.
          </p>
        </div>
        <Link
          href="/categories"
          className="inline-flex items-center gap-1 text-sm font-semibold text-primary hover:underline"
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
              <Link key={category._id} href={`/listings?categoryId=${category._id}`} className="group block h-full">
                <Card className="h-full rounded-2xl border-border/80 transition-all duration-300 group-hover:-translate-y-1 group-hover:border-primary/30 group-hover:shadow-lg group-hover:shadow-primary/10">
                  <CardContent className="flex items-center gap-4 py-1">
                    <div
                      className={`flex size-12 shrink-0 items-center justify-center rounded-xl transition-transform group-hover:scale-105 ${ACCENTS[index % ACCENTS.length]}`}
                    >
                      <Icon className="size-6" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="font-bold">{category.name}</p>
                      <p className="line-clamp-1 text-sm text-muted-foreground">
                        {category.description || "Explore listings"}
                      </p>
                    </div>
                    <span className="shrink-0 rounded-full bg-muted px-2.5 py-1 text-xs font-semibold text-muted-foreground">
                      {category.listingCount ?? 0} ads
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
