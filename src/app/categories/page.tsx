import Link from "next/link";
import { ArrowRight } from "lucide-react";
import RequireAuth from "@/components/auth/require-auth";
import CategoriesGrid from "@/components/marketplace/categories-grid";
import { Button } from "@/components/ui/button";

export const metadata = { title: "Categories" };

export default function CategoriesPage() {
  return (
    <RequireAuth>
    <div className="mx-auto max-w-6xl px-4 py-10">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Browse categories</h1>
          <p className="mt-2 max-w-xl text-muted-foreground">
            Everything on Bechedaw is grouped into six community categories. Pick one to see
            live listings from approved sellers.
          </p>
        </div>
        <Button asChild variant="outline">
          <Link href="/listings">
            All listings <ArrowRight className="ml-1 size-4" />
          </Link>
        </Button>
      </div>

      <CategoriesGrid />

      <div className="mt-10 flex flex-wrap items-center justify-between gap-4 rounded-xl border bg-muted/40 p-6">
        <div>
          <p className="font-semibold">Have something to sell?</p>
          <p className="text-sm text-muted-foreground">
            Apply to become a verified seller and list your first item today.
          </p>
        </div>
        <Button asChild>
          <Link href="/dashboard/user/become-seller">
            Become a seller <ArrowRight className="ml-1 size-4" />
          </Link>
        </Button>
      </div>
    </div>
    </RequireAuth>
  );
}
