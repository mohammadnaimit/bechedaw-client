import { CreditCard, PackageCheck, Search, UserPlus } from "lucide-react";
import Reveal from "@/components/motion/reveal";

const STEPS = [
  {
    icon: UserPlus,
    title: "Create your account",
    text: "Sign up free as a buyer, or apply as a seller and get approved by our admin team.",
  },
  {
    icon: Search,
    title: "List or find an item",
    text: "Sellers post items for review; buyers search, filter and compare across six categories.",
  },
  {
    icon: CreditCard,
    title: "Pay securely",
    text: "Checkout runs through Stripe. Payments are recorded once — you are never charged twice.",
  },
  {
    icon: PackageCheck,
    title: "Receive & review",
    text: "Track the order, confirm delivery and leave a review to help the community.",
  },
];

/** "How Bechedaw.com Works" — the four-step journey from sign-up to review. */
export default function HowItWorks() {
  return (
    <section className="mx-auto max-w-6xl px-4 py-16 sm:py-20">
      <Reveal className="mx-auto max-w-2xl text-center">
        <p className="text-sm font-semibold uppercase tracking-[0.18em] text-primary">
          Simple by design
        </p>
        <h2 className="mt-2 text-3xl font-extrabold sm:text-4xl">
          How <span className="font-serif font-normal italic text-primary">Bechedaw.com</span>{" "}
          works
        </h2>
        <p className="mt-3 text-muted-foreground">
          Four steps from browsing to doorstep — built so both sides feel safe.
        </p>
      </Reveal>

      <div className="relative mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {/* dashed connector on wide screens */}
        <div
          aria-hidden
          className="absolute left-[12.5%] right-[12.5%] top-8 hidden border-t-2 border-dashed border-primary/25 lg:block"
        />
        {STEPS.map((step, index) => (
          <Reveal key={step.title} delay={index * 0.08} className="relative">
            <div className="flex h-full flex-col items-center rounded-2xl border border-border/80 bg-card p-6 text-center shadow-sm transition hover:-translate-y-1 hover:shadow-lg hover:shadow-primary/5">
              <div className="relative flex size-16 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-lg shadow-primary/25">
                <step.icon className="size-7" />
                <span className="absolute -right-2 -top-2 flex size-7 items-center justify-center rounded-full bg-saffron text-xs font-extrabold text-saffron-foreground shadow">
                  {index + 1}
                </span>
              </div>
              <h3 className="mt-5 text-lg font-bold">{step.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{step.text}</p>
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
