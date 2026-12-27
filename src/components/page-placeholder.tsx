import type { ReactNode } from "react";
import { Construction } from "lucide-react";
import { Button } from "@/components/ui/button";
import Link from "next/link";

/**
 * Temporary page shell used while a route is being built out in a later
 * phase. Keeps navigation working and never shows a raw 404.
 */
export default function PagePlaceholder({
  title,
  description,
  backHref = "/",
  backLabel = "Back to Home",
}: {
  title: string;
  description: string;
  backHref?: string;
  backLabel?: string;
}) {
  const content: ReactNode = (
    <main className="mx-auto flex max-w-2xl flex-col items-center px-4 py-24 text-center">
      <span className="flex size-14 items-center justify-center rounded-full bg-muted">
        <Construction className="size-7 text-muted-foreground" />
      </span>
      <h1 className="mt-6 text-3xl font-bold tracking-tight">{title}</h1>
      <p className="mt-3 text-muted-foreground">{description}</p>
      <Button asChild className="mt-8">
        <Link href={backHref}>{backLabel}</Link>
      </Button>
    </main>
  );

  return content;
}
