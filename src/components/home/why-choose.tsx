import { BadgeCheck, Bot, CreditCard, ShieldCheck, Star } from "lucide-react";
import Reveal from "@/components/motion/reveal";
import { cn } from "@/lib/utils";

const BENEFITS = [
  {
    icon: BadgeCheck,
    title: "Verified Sellers",
    text: "Every seller is reviewed and approved by an admin before a single listing goes live — so you always know who you are buying from.",
    accent: "bg-primary/10 text-primary",
    span: "lg:col-span-3",
    featured: true,
  },
  {
    icon: Bot,
    title: "AI Shopping Assistant",
    text: "Describe what you need in plain language and our Gemini-powered assistant suggests matching listings from the marketplace.",
    accent: "bg-saffron/25 text-saffron-foreground",
    span: "lg:col-span-3",
    featured: true,
  },
  {
    icon: ShieldCheck,
    title: "Moderated Listings",
    text: "New listings pass through admin moderation, keeping spam and misleading posts off the marketplace.",
    accent: "bg-sky-500/10 text-sky-600",
    span: "lg:col-span-2",
  },
  {
    icon: CreditCard,
    title: "Secure Payments",
    text: "Stripe-hosted checkout with idempotent payment records — no duplicate charges, ever.",
    accent: "bg-emerald-500/10 text-emerald-600",
    span: "lg:col-span-2",
  },
  {
    icon: Star,
    title: "Community Reviews",
    text: "Only buyers with delivered orders can leave a review — one honest rating per purchase.",
    accent: "bg-amber-500/10 text-amber-600",
    span: "lg:col-span-2",
  },
];

/** "Why Choose Bechedaw.com?" — five trust-building benefits in a bento grid. */
export default function WhyChoose() {
  return (
    <section className="border-y border-border/70 bg-secondary/40">
      <div className="mx-auto max-w-6xl px-4 py-16 sm:py-20">
        <Reveal className="mx-auto max-w-2xl text-center">
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-primary">
            Built on trust
          </p>
          <h2 className="mt-2 text-3xl font-extrabold sm:text-4xl">
            Why choose <span className="font-serif font-normal italic text-primary">Bechedaw.com</span>?
          </h2>
          <p className="mt-3 text-muted-foreground">
            A marketplace is only as good as the people and safeguards behind it.
          </p>
        </Reveal>

        <div className="mt-12 grid gap-5 lg:grid-cols-6">
          {BENEFITS.map((benefit, index) => (
            <Reveal key={benefit.title} delay={index * 0.06} className={cn(benefit.span)}>
              <div
                className={cn(
                  "group relative flex h-full flex-col overflow-hidden rounded-2xl border p-6 transition hover:-translate-y-1 hover:shadow-lg hover:shadow-primary/5 sm:p-7",
                  benefit.featured
                    ? "border-primary/15 bg-card shadow-md shadow-primary/5"
                    : "border-border/80 bg-card/80",
                )}
              >
                {benefit.featured && (
                  <div
                    aria-hidden
                    className="pointer-events-none absolute -right-10 -top-10 size-36 rounded-full bg-saffron/15 blur-2xl transition group-hover:bg-saffron/25"
                  />
                )}
                <span
                  className={cn(
                    "flex size-12 items-center justify-center rounded-2xl transition group-hover:scale-105",
                    benefit.accent,
                  )}
                >
                  <benefit.icon className="size-6" />
                </span>
                <h3 className={cn("mt-5 font-bold", benefit.featured ? "text-xl" : "text-lg")}>
                  {benefit.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{benefit.text}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
