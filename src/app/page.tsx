import Link from "next/link";
import { ArrowRight, BadgeCheck, Bot, ShieldCheck, Sparkles } from "lucide-react";
import AssistantOpenButton from "@/components/ai/assistant-open-button";
import CategoryStrip from "@/components/home/category-strip";
import FeaturedListings from "@/components/home/featured-listings";
import { Button } from "@/components/ui/button";

const FEATURES = [
  {
    icon: BadgeCheck,
    title: "Approved sellers only",
    text: "Every seller is reviewed by an admin before a single listing goes live.",
  },
  {
    icon: ShieldCheck,
    title: "Secure JWT payments",
    text: "Stripe-powered checkout with idempotent payment records — never charged twice.",
  },
  {
    icon: Bot,
    title: "AI shopping assistant",
    text: "Ask the Gemini-powered assistant for product suggestions and comparisons.",
  },
  {
    icon: Sparkles,
    title: "Smart search",
    text: "Server-side search, filters, sorting and pagination across thousands of listings.",
  },
];

export default function HomePage() {
  return (
    <div>
      {/* Hero */}
      <section className="border-b border-border bg-gradient-to-b from-primary/5 to-transparent">
        <div className="mx-auto max-w-6xl px-4 py-20 text-center sm:py-28">
          <p className="mx-auto mb-4 inline-flex items-center gap-2 rounded-full border border-border bg-background px-3 py-1 text-xs font-medium text-muted-foreground">
            <span className="size-1.5 rounded-full bg-green-500" aria-hidden />
            Community marketplace — Assignment 10
          </p>

          <h1 className="mx-auto max-w-3xl text-4xl font-bold tracking-tight sm:text-6xl">
            Buy &amp; sell with your <span className="text-primary">neighbours</span>, safely.
          </h1>

          <p className="mx-auto mt-5 max-w-xl text-base text-muted-foreground sm:text-lg">
            Bechedaw connects buyers and sellers in one trusted community — verified sellers,
            secure checkout and an AI assistant that helps you find the right thing.
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Button size="lg" asChild>
              <Link href="/listings">
                Browse listings <ArrowRight className="ml-1 size-4" />
              </Link>
            </Button>
            <Button size="lg" variant="outline" asChild>
              <Link href="/register">Start buying or selling</Link>
            </Button>
            <AssistantOpenButton />
          </div>
        </div>
      </section>

      {/* Featured listings (live from /api/listings/featured) */}
      <FeaturedListings />

      {/* Categories (live from /api/categories?withCount=true) */}
      <CategoryStrip />

      {/* Features */}
      <section className="mx-auto max-w-6xl px-4 py-16">
        <h2 className="text-center text-2xl font-bold sm:text-3xl">
          Everything a community marketplace needs
        </h2>

        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURES.map((feature) => (
            <div
              key={feature.title}
              className="rounded-xl border border-border bg-card p-6 shadow-sm"
            >
              <feature.icon className="size-6 text-primary" />
              <h3 className="mt-4 font-semibold">{feature.title}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{feature.text}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
