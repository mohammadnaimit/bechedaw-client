import Link from "next/link";
import { ArrowRight, Store } from "lucide-react";
import Reveal from "@/components/motion/reveal";
import { Button } from "@/components/ui/button";

/** Closing call-to-action band: convert visitors into sellers or browsers. */
export default function CtaBand() {
  return (
    <section className="mx-auto max-w-6xl px-4 pb-20">
      <Reveal>
        <div className="relative overflow-hidden rounded-[2rem] bg-brand-ink px-6 py-14 text-center text-white sm:px-12 sm:py-16">
          {/* decorative layers */}
          <div
            aria-hidden
            className="pointer-events-none absolute -left-20 -top-24 size-72 rounded-full bg-primary/50 blur-3xl"
          />
          <div
            aria-hidden
            className="pointer-events-none absolute -bottom-28 -right-16 size-80 rounded-full bg-saffron/30 blur-3xl"
          />
          <div
            aria-hidden
            className="bg-dots pointer-events-none absolute inset-0 opacity-[0.12] [mask-image:radial-gradient(ellipse_at_center,black,transparent_75%)]"
          />

          <div className="relative mx-auto max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-saffron">
              Join the community
            </p>
            <h2 className="mt-3 text-3xl font-extrabold leading-tight sm:text-[2.6rem]">
              Got something to sell?{" "}
              <span className="font-serif font-normal italic text-saffron">Sell it</span> on
              Bechedaw.
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-white/70">
              Declutter your home, earn from things you no longer use, or find a pre-loved
              bargain from a verified neighbour. Free to join — admin approval keeps it safe.
            </p>

            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <Button
                size="lg"
                className="h-12 rounded-full bg-saffron px-6 text-base font-semibold text-saffron-foreground shadow-lg shadow-black/20 hover:bg-saffron/90"
                asChild
              >
                <Link href="/dashboard/user/become-seller">
                  <Store className="size-4" /> Start Selling
                </Link>
              </Button>
              <Button
                size="lg"
                variant="outline"
                className="h-12 rounded-full border-white/25 bg-white/5 px-6 text-base text-white hover:bg-white/15 hover:text-white"
                asChild
              >
                <Link href="/listings">
                  Explore Listings <ArrowRight className="size-4" />
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </Reveal>
    </section>
  );
}
