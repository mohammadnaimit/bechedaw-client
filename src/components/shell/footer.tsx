"use client";

import Link from "next/link";
import { useState } from "react";
import { AtSign, MapPin, Phone, Send, ShoppingBag } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { FacebookLogo, InstagramLogo, XLogo, YouTubeLogo } from "./social-icons";

const QUICK_LINKS = [
  { href: "/", label: "Home" },
  { href: "/listings", label: "Browse Listings" },
  { href: "/categories", label: "Categories" },
  { href: "/about", label: "About Us" },
  { href: "/contact", label: "Contact" },
];

const IMPORTANT_LINKS = [
  { href: "/about", label: "About Us" },
  { href: "/contact", label: "Contact" },
  { href: "/terms", label: "Terms of Service" },
  { href: "/dashboard/user/become-seller", label: "Become a Seller" },
];

const SOCIAL_LINKS = [
  { href: "https://x.com", label: "X (formerly Twitter)", Icon: XLogo },
  { href: "https://facebook.com", label: "Facebook", Icon: FacebookLogo },
  { href: "https://instagram.com", label: "Instagram", Icon: InstagramLogo },
  { href: "https://youtube.com", label: "YouTube", Icon: YouTubeLogo },
];

export default function Footer() {
  const [email, setEmail] = useState("");

  /** UI-only newsletter box (the doc marks it optional/static). */
  function handleSubscribe(event: React.FormEvent) {
    event.preventDefault();
    if (!email.trim()) return;
    toast.success("Thanks for subscribing!", {
      description: "We will keep you posted about new community deals.",
    });
    setEmail("");
  }

  return (
    <footer className="site-footer relative overflow-hidden bg-brand-ink text-white/75">
      {/* decorative soft glow */}
      <div
        aria-hidden
        className="pointer-events-none absolute -right-24 -top-24 size-72 rounded-full bg-saffron/20 blur-3xl"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -bottom-32 -left-16 size-80 rounded-full bg-primary/40 blur-3xl"
      />

      <div className="relative mx-auto max-w-6xl px-4 py-14">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          {/* Brand */}
          <div>
            <Link href="/" className="flex items-center gap-2.5 font-semibold text-white">
              <span className="relative flex size-9 items-center justify-center rounded-xl bg-white/10 text-saffron ring-1 ring-white/15">
                <ShoppingBag className="size-[18px]" />
              </span>
              <span className="text-lg tracking-tight">Bechedaw.com</span>
            </Link>
            <p className="mt-4 text-sm leading-relaxed text-white/65">
              The trusted community marketplace for pre-owned goods — verified sellers,
              moderated listings and secure payments.
            </p>

            {/* Social links — new X logo, not the old Twitter bird */}
            <div className="mt-5 flex items-center gap-2">
              {SOCIAL_LINKS.map(({ href, label, Icon }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={label}
                  className="flex size-9 items-center justify-center rounded-full border border-white/15 text-white/70 transition hover:border-saffron hover:bg-saffron hover:text-saffron-foreground"
                >
                  <Icon className="size-4" />
                </a>
              ))}
            </div>
          </div>

          {/* Quick navigation */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-[0.18em] text-saffron">
              Quick Links
            </h3>
            <ul className="mt-4 space-y-2.5">
              {QUICK_LINKS.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-sm text-white/70 transition hover:text-white"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Important pages */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-[0.18em] text-saffron">
              Important
            </h3>
            <ul className="mt-4 space-y-2.5">
              {IMPORTANT_LINKS.map((link) => (
                <li key={link.label}>
                  <Link
                    href={link.href}
                    className="text-sm text-white/70 transition hover:text-white"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact + newsletter */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-[0.18em] text-saffron">
              Stay in the loop
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-white/70">
              <li className="flex items-center gap-2">
                <MapPin className="size-4 shrink-0 text-saffron" /> Dhaka, Bangladesh
              </li>
              <li className="flex items-center gap-2">
                <Phone className="size-4 shrink-0 text-saffron" /> +880 1700-000000
              </li>
              <li className="flex items-center gap-2">
                <AtSign className="size-4 shrink-0 text-saffron" /> support@bechedaw.com
              </li>
            </ul>

            {/* Newsletter (UI only) */}
            <form onSubmit={handleSubscribe} className="mt-5">
              <label htmlFor="newsletter-email" className="text-sm font-medium text-white">
                Newsletter
              </label>
              <div className="mt-2 flex gap-2">
                <Input
                  id="newsletter-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="border-white/15 bg-white/10 text-white placeholder:text-white/40"
                />
                <Button type="submit" className="bg-saffron text-saffron-foreground hover:bg-saffron/90">
                  <Send className="size-4" />
                  <span className="sr-only">Subscribe</span>
                  Join
                </Button>
              </div>
            </form>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-3 border-t border-white/10 pt-6 text-sm text-white/55 sm:flex-row">
          <p>© Bechedaw.com — Community Buy &amp; Sell Marketplace. All rights reserved.</p>
          <p className="flex items-center gap-1.5">
            Built for the community <span aria-hidden>·</span>
            <span className="text-saffron">Made in Bangladesh</span>
          </p>
        </div>
      </div>
    </footer>
  );
}
