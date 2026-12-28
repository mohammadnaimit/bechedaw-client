"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  Bot,
  Check,
  MapPin,
  ShieldCheck,
  Sparkles,
  Star,
  Store,
} from "lucide-react";
import AssistantOpenButton from "@/components/ai/assistant-open-button";
import { Button } from "@/components/ui/button";
import api from "@/lib/api";
import { formatTaka } from "@/lib/dashboard-types";
import type { PublicListing } from "@/lib/marketplace-types";

const TRUST_POINTS = [
  "Admin-approved sellers",
  "Stripe-protected payments",
  "AI shopping assistant",
];

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  show: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, delay: 0.08 * i, ease: "easeOut" as const },
  }),
};

/**
 * Home hero: headline + primary calls to action ("Start Selling",
 * "Explore Listings") beside a live product-card composition built from the
 * latest featured listing.
 */
export default function Hero() {
  const [featured, setFeatured] = useState<PublicListing | null>(null);

  useEffect(() => {
    let active = true;
    void (async () => {
      try {
        const { data } = await api.get<{ listings: PublicListing[] }>(
          "/api/listings/featured?limit=1",
        );
        if (active) setFeatured(data.listings[0] ?? null);
      } catch {
        /* the hero still renders without a featured listing */
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const seller = featured && typeof featured.sellerId === "object" ? featured.sellerId : null;

  return (
    <section className="relative overflow-hidden border-b border-border/70">
      {/* Backdrop */}
      <div aria-hidden className="brand-glow absolute inset-0 -z-10" />
      <div
        aria-hidden
        className="bg-dots absolute inset-0 -z-10 opacity-50 [mask-image:linear-gradient(to_bottom,black,transparent_85%)]"
      />
      <div
        aria-hidden
        className="absolute -left-24 top-24 -z-10 size-72 rounded-full bg-primary/10 blur-3xl"
      />

      <div className="mx-auto grid max-w-6xl items-center gap-14 px-4 pb-20 pt-14 sm:pt-20 lg:grid-cols-[1.05fr_0.95fr] lg:gap-10 lg:pb-24">
        {/* Copy */}
        <div className="text-center lg:text-left">
          <motion.p
            variants={fadeUp}
            custom={0}
            initial="hidden"
            animate="show"
            className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-background/80 px-3.5 py-1.5 text-xs font-semibold text-primary shadow-sm backdrop-blur"
          >
            <Sparkles className="size-3.5 text-saffron" />
            Community buy &amp; sell marketplace
            <span className="hidden h-3 w-px bg-border sm:inline-block" aria-hidden />
            <span className="hidden text-muted-foreground sm:inline">Made for Bangladesh</span>
          </motion.p>

          <motion.h1
            variants={fadeUp}
            custom={1}
            initial="hidden"
            animate="show"
            className="mx-auto mt-5 max-w-2xl text-4xl font-extrabold leading-[1.08] tracking-tight sm:text-5xl lg:mx-0 lg:text-[3.6rem]"
          >
            Buy &amp; sell with your{" "}
            <span className="relative inline-block whitespace-normal font-serif text-[1.1em] font-normal italic text-primary sm:whitespace-nowrap">
              neighbours
              <svg
                aria-hidden
                viewBox="0 0 220 14"
                className="absolute -bottom-1 left-0 h-3 w-full text-saffron"
                preserveAspectRatio="none"
              >
                <path
                  d="M3 10 C 55 2, 150 2, 217 8"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="5"
                  strokeLinecap="round"
                />
              </svg>
            </span>
            , safely.
          </motion.h1>

          <motion.p
            variants={fadeUp}
            custom={2}
            initial="hidden"
            animate="show"
            className="mx-auto mt-6 max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg lg:mx-0"
          >
            Bechedaw brings buyers and sellers in one trusted community — verified sellers,
            admin-moderated listings, secure Stripe checkout and an AI assistant that helps
            you find the right thing.
          </motion.p>

          <motion.div
            variants={fadeUp}
            custom={3}
            initial="hidden"
            animate="show"
            className="mt-8 flex flex-wrap items-center justify-center gap-3 lg:justify-start"
          >
            <Button size="lg" className="h-12 rounded-full px-6 text-base shadow-lg shadow-primary/25" asChild>
              <Link href="/dashboard/user/become-seller">
                <Store className="size-4" /> Start Selling
              </Link>
            </Button>
            <Button
              size="lg"
              variant="outline"
              className="h-12 rounded-full border-primary/25 bg-background/70 px-6 text-base backdrop-blur hover:bg-secondary"
              asChild
            >
              <Link href="/listings">
                Explore Listings <ArrowRight className="size-4" />
              </Link>
            </Button>
            <AssistantOpenButton />
          </motion.div>

          <motion.ul
            variants={fadeUp}
            custom={4}
            initial="hidden"
            animate="show"
            className="mt-8 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-sm text-muted-foreground lg:justify-start"
          >
            {TRUST_POINTS.map((point) => (
              <li key={point} className="flex items-center gap-1.5">
                <span className="flex size-4 items-center justify-center rounded-full bg-primary/10 text-primary">
                  <Check className="size-3" strokeWidth={3} />
                </span>
                {point}
              </li>
            ))}
          </motion.ul>
        </div>

        {/* Visual composition */}
        <motion.div
          initial={{ opacity: 0, scale: 0.94, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.15, ease: "easeOut" }}
          className="relative mx-auto w-full max-w-md lg:max-w-none"
        >
          {/* back plate */}
          <div
            aria-hidden
            className="absolute -inset-3 -z-10 rotate-2 rounded-[2rem] bg-gradient-to-br from-primary/15 via-saffron/20 to-transparent blur-[1px]"
          />
          <div
            aria-hidden
            className="bg-dots absolute -right-6 -top-6 -z-10 size-32 rounded-2xl opacity-60"
          />

          {/* Product card */}
          <div className="relative rounded-[1.75rem] border border-border/80 bg-card p-3 shadow-2xl shadow-primary/10">
            <div className="relative overflow-hidden rounded-[1.3rem] bg-secondary">
              {featured?.images?.[0] ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={featured.images[0]}
                  alt={featured.title}
                  className="aspect-[4/3] w-full object-cover"
                />
              ) : (
                <div className="flex aspect-[4/3] w-full flex-col items-center justify-center gap-2 bg-gradient-to-br from-secondary via-background to-accent text-primary">
                  <span className="flex size-16 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-lg">
                    <Store className="size-8" />
                  </span>
                  <p className="text-sm font-medium text-muted-foreground">
                    Fresh community deals every day
                  </p>
                </div>
              )}
              <span className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-full bg-background/90 px-2.5 py-1 text-xs font-semibold shadow-sm backdrop-blur">
                <Star className="size-3.5 fill-saffron text-saffron" /> Featured
              </span>
              {featured && (
                <span className="absolute bottom-3 left-3 rounded-full bg-brand-ink/85 px-3 py-1.5 text-sm font-bold text-white backdrop-blur">
                  {formatTaka(featured.price)}
                </span>
              )}
            </div>

            <div className="px-2 pb-1 pt-4">
              <p className="line-clamp-1 text-base font-bold">
                {featured ? featured.title : "Your next great find is waiting"}
              </p>
              <div className="mt-1.5 flex items-center justify-between gap-3 text-sm text-muted-foreground">
                <span className="flex min-w-0 items-center gap-1.5">
                  <MapPin className="size-3.5 shrink-0" />
                  <span className="truncate">{featured?.location ?? "Dhaka, Bangladesh"}</span>
                </span>
                {seller && (
                  <span className="flex shrink-0 items-center gap-1 text-primary">
                    <BadgeCheck className="size-3.5" />
                    <span className="max-w-28 truncate text-xs font-medium">
                      {seller.businessName || seller.name}
                    </span>
                  </span>
                )}
              </div>
              <Button asChild className="mt-4 w-full rounded-xl">
                <Link href={featured ? `/listings/${featured._id}` : "/listings"}>
                  {featured ? "View this listing" : "Explore listings"}
                  <ArrowUpRight className="size-4" />
                </Link>
              </Button>
            </div>
          </div>

          {/* Floating chip: secure payment */}
          <motion.div
            animate={{ y: [0, -9, 0] }}
            transition={{ duration: 4.5, repeat: Infinity, ease: "easeInOut" }}
            className="absolute -left-3 top-10 hidden items-center gap-2 rounded-2xl border border-border/70 bg-card/95 px-3 py-2.5 shadow-xl shadow-primary/10 backdrop-blur sm:flex sm:-left-8"
          >
            <span className="flex size-8 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <ShieldCheck className="size-4" />
            </span>
            <div className="leading-tight">
              <p className="text-xs font-bold">Payment secured</p>
              <p className="text-[11px] text-muted-foreground">Stripe checkout</p>
            </div>
          </motion.div>

          {/* Floating chip: AI assistant */}
          <motion.div
            animate={{ y: [0, 9, 0] }}
            transition={{ duration: 5.2, repeat: Infinity, ease: "easeInOut", delay: 0.4 }}
            className="absolute -bottom-6 -right-2 hidden items-center gap-2 rounded-2xl border border-border/70 bg-card/95 px-3 py-2.5 shadow-xl shadow-primary/10 backdrop-blur sm:flex sm:-right-6"
          >
            <span className="flex size-8 items-center justify-center rounded-xl bg-saffron/25 text-saffron-foreground">
              <Bot className="size-4" />
            </span>
            <div className="leading-tight">
              <p className="text-xs font-bold">AI shopping buddy</p>
              <p className="text-[11px] text-muted-foreground">Ask anything, anytime</p>
            </div>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
