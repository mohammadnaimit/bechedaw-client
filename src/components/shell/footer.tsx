"use client";

import Link from "next/link";
import { useState } from "react";
import { AtSign, MapPin, Phone, ShoppingBag } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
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
    <footer className="border-t border-border bg-muted/40">
      <div className="mx-auto max-w-6xl px-4 py-12">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          {/* Brand */}
          <div>
            <Link href="/" className="flex items-center gap-2 font-semibold">
              <span className="flex size-8 items-center justify-center rounded-md bg-primary text-primary-foreground">
                <ShoppingBag className="size-4" />
              </span>
              <span className="text-lg tracking-tight">Bechedaw.com</span>
            </Link>
            <p className="mt-3 text-sm text-muted-foreground">
              The trusted community marketplace for pre-owned goods — verified sellers,
              moderated listings and secure payments.
            </p>

            {/* Social links — new X logo, not the old Twitter bird */}
            <div className="mt-4 flex items-center gap-2">
              {SOCIAL_LINKS.map(({ href, label, Icon }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={label}
                  className="flex size-9 items-center justify-center rounded-md border border-border text-muted-foreground transition hover:border-primary hover:text-primary"
                >
                  <Icon className="size-4" />
                </a>
              ))}
            </div>
          </div>

          {/* Quick navigation */}
          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wide">Quick Links</h3>
            <ul className="mt-4 space-y-2">
              {QUICK_LINKS.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-sm text-muted-foreground transition hover:text-foreground"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Important pages */}
          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wide">Important</h3>
            <ul className="mt-4 space-y-2">
              {IMPORTANT_LINKS.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-sm text-muted-foreground transition hover:text-foreground"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact + newsletter */}
          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wide">Contact</h3>
            <ul className="mt-4 space-y-2 text-sm text-muted-foreground">
              <li className="flex items-center gap-2">
                <MapPin className="size-4 shrink-0 text-primary" /> Dhaka, Bangladesh
              </li>
              <li className="flex items-center gap-2">
                <Phone className="size-4 shrink-0 text-primary" /> +880 1700-000000
              </li>
              <li className="flex items-center gap-2">
                <AtSign className="size-4 shrink-0 text-primary" /> support@bechedaw.com
              </li>
            </ul>

            {/* Newsletter (UI only) */}
            <form onSubmit={handleSubscribe} className="mt-5">
              <label htmlFor="newsletter-email" className="text-sm font-medium">
                Newsletter
              </label>
              <div className="mt-2 flex gap-2">
                <Input
                  id="newsletter-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="bg-background"
                />
                <Button type="submit">Join</Button>
              </div>
            </form>
          </div>
        </div>

        <div className="mt-10 border-t border-border pt-6 text-center text-sm text-muted-foreground">
          <p>© Bechedaw.com — Community Buy &amp; Sell Marketplace. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}
