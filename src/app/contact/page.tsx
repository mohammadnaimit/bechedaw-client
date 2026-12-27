"use client";

import { AtSign, MapPin, Phone } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

const CONTACT_DETAILS = [
  { icon: MapPin, title: "Office", value: "Dhaka, Bangladesh" },
  { icon: Phone, title: "Phone", value: "+880 1700-000000" },
  { icon: AtSign, title: "Email", value: "support@bechedaw.com" },
];

export default function ContactPage() {
  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    event.currentTarget.reset();
    toast.success("Message sent!", {
      description: "Thanks for reaching out — we will reply within one business day.",
    });
  }

  return (
    <main className="mx-auto max-w-6xl px-4 py-14">
      <div className="mx-auto max-w-2xl text-center">
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">Contact us</h1>
        <p className="mt-4 text-muted-foreground">
          Questions about an order, a seller application or a listing? Send us a message and
          the Bechedaw team will get back to you.
        </p>
      </div>

      <div className="mt-12 grid gap-10 lg:grid-cols-5">
        {/* Contact details */}
        <div className="space-y-6 lg:col-span-2">
          {CONTACT_DETAILS.map((detail) => (
            <div key={detail.title} className="rounded-xl border border-border bg-card p-5">
              <div className="flex items-center gap-3">
                <span className="flex size-10 items-center justify-center rounded-lg bg-primary/10">
                  <detail.icon className="size-5 text-primary" />
                </span>
                <div>
                  <p className="font-semibold">{detail.title}</p>
                  <p className="text-sm text-muted-foreground">{detail.value}</p>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Message form */}
        <form onSubmit={handleSubmit} className="space-y-4 rounded-xl border border-border bg-card p-6 lg:col-span-3">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="contact-name">Your name</Label>
              <Input id="contact-name" name="name" placeholder="Full name" required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="contact-email">Email</Label>
              <Input id="contact-email" type="email" name="email" placeholder="you@example.com" required />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="contact-subject">Subject</Label>
            <Input id="contact-subject" name="subject" placeholder="How can we help?" required />
          </div>

          <div className="space-y-2">
            <Label htmlFor="contact-message">Message</Label>
            <Textarea
              id="contact-message"
              name="message"
              rows={5}
              placeholder="Write your message here…"
              required
            />
          </div>

          <Button type="submit" className="w-full sm:w-auto">
            Send message
          </Button>
        </form>
      </div>
    </main>
  );
}
