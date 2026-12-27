import { BadgeCheck, Bot, ShieldCheck, Sparkles, Users } from "lucide-react";

export const metadata = { title: "About Us" };

const VALUES = [
  {
    icon: Users,
    title: "Community first",
    text: "Bechedaw.com replaces chaotic social-media buy-and-sell groups with one trusted, organised space for neighbours.",
  },
  {
    icon: BadgeCheck,
    title: "Verified sellers",
    text: "Every seller passes an admin review before listing, so buyers know who they are dealing with.",
  },
  {
    icon: ShieldCheck,
    title: "Moderated listings",
    text: "Each listing is approved by an admin before it appears in the public marketplace.",
  },
  {
    icon: Bot,
    title: "AI assistance",
    text: "The Bechedaw Assistant uses Google Gemini to match buyers with the right listings in seconds.",
  },
];

export default function AboutPage() {
  return (
    <main>
      {/* Hero */}
      <section className="border-b border-border bg-gradient-to-b from-primary/5 to-transparent">
        <div className="mx-auto max-w-4xl px-4 py-16 text-center sm:py-20">
          <h1 className="text-3xl font-bold tracking-tight sm:text-5xl">About Bechedaw.com</h1>
          <p className="mx-auto mt-5 max-w-2xl text-muted-foreground sm:text-lg">
            Bechedaw means “give it away” in Bangla — and that is exactly the spirit of this
            marketplace: giving pre-owned goods a second life inside a trusted community.
          </p>
        </div>
      </section>

      {/* Mission */}
      <section className="mx-auto max-w-4xl px-4 py-14">
        <h2 className="text-2xl font-bold">Our mission</h2>
        <p className="mt-4 leading-relaxed text-muted-foreground">
          Buying and selling second-hand items through informal chat groups is risky: sellers
          cannot be verified, prices are impossible to search, and payments happen in cash with
          no accountability. Bechedaw.com solves this with verified sellers, moderated listings,
          structured search, secure online payments through Stripe, and buyer reviews that build
          real seller trust scores.
        </p>

        <h2 className="mt-10 text-2xl font-bold">What makes us different</h2>
        <div className="mt-6 grid gap-6 sm:grid-cols-2">
          {VALUES.map((value) => (
            <div key={value.title} className="rounded-xl border border-border bg-card p-6">
              <value.icon className="size-6 text-primary" />
              <h3 className="mt-3 font-semibold">{value.title}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{value.text}</p>
            </div>
          ))}
        </div>

        <h2 className="mt-10 text-2xl font-bold">How it works</h2>
        <ol className="mt-4 list-decimal space-y-2 pl-5 text-muted-foreground">
          <li>Create an account as a buyer or a seller.</li>
          <li>List your product or browse the marketplace.</li>
          <li>Complete a secure Stripe transaction.</li>
          <li>Receive the product and leave a review.</li>
        </ol>

        <div className="mt-10 flex items-center gap-3 rounded-xl border border-primary/30 bg-primary/5 p-6">
          <Sparkles className="size-6 shrink-0 text-primary" />
          <p className="text-sm">
            Built as <span className="font-semibold">Assignment 10</span> — a full-stack,
            role-based marketplace with BetterAuth, MongoDB, Express, Next.js, Stripe and
            Google Gemini.
          </p>
        </div>
      </section>
    </main>
  );
}
