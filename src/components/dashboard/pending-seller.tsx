"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  BadgeCheck,
  Clock,
  Mail,
  RefreshCw,
  ShieldAlert,
  Store,
  XCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import api from "@/lib/api";
import { formatDate } from "@/lib/dashboard-types";
import { useAuth } from "@/providers/auth-provider";

interface MyApplication {
  _id: string;
  businessName: string;
  businessDescription: string;
  status: "pending" | "approved" | "rejected";
  rejectionReason: string;
  createdAt: string;
  reviewedAt?: string | null;
}

/**
 * Pending-approval screen for seller accounts that an admin has not approved
 * yet. Shown on every /dashboard/seller/* route until sellerStatus is approved.
 */
export default function PendingSeller() {
  const { user } = useAuth();
  const [application, setApplication] = useState<MyApplication | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    void (async () => {
      try {
        const { data } = await api.get<{ application: MyApplication | null }>(
          "/api/seller-applications/me",
        );
        if (active) setApplication(data.application);
      } catch {
        /* fall back to the generic pending screen */
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const rejected =
    user?.sellerStatus === "rejected" || application?.status === "rejected";

  return (
    <div className="mx-auto max-w-2xl">
      <Card className="overflow-hidden rounded-3xl shadow-xl shadow-primary/5">
        <div
          className={`relative px-6 py-8 text-center text-white sm:px-10 ${
            rejected ? "bg-destructive" : "bg-brand-ink"
          }`}
        >
          <div
            aria-hidden
            className="pointer-events-none absolute -right-12 -top-16 size-48 rounded-full bg-saffron/25 blur-3xl"
          />
          <span className="relative mx-auto flex size-16 items-center justify-center rounded-2xl bg-white/10 ring-1 ring-white/20">
            {rejected ? (
              <XCircle className="size-8 text-white" />
            ) : (
              <Clock className="size-8 text-saffron" />
            )}
          </span>
          <h1 className="relative mt-5 text-2xl font-extrabold sm:text-3xl">
            {rejected ? "Seller application not approved" : "Seller account pending approval"}
          </h1>
          <p className="relative mx-auto mt-2 max-w-md text-sm text-white/75">
            {rejected
              ? "An admin reviewed your seller request and could not approve it this time."
              : "Thanks for your patience! Our admin team is reviewing your seller account. You will be notified as soon as a decision is made."}
          </p>
        </div>

        <CardContent className="space-y-6 p-6 sm:p-8">
          <div className="flex items-start gap-3 rounded-2xl bg-secondary/60 p-4 text-sm">
            <Store className="mt-0.5 size-5 shrink-0 text-primary" />
            <div>
              <p className="font-semibold">
                {user?.businessName || application?.businessName || user?.name}
              </p>
              <p className="text-muted-foreground">
                {user?.email}
                {application?.createdAt ? ` · Requested ${formatDate(application.createdAt)}` : ""}
              </p>
            </div>
          </div>

          {loading ? (
            <div className="h-20 animate-pulse rounded-2xl bg-muted" />
          ) : application ? (
            <div className="rounded-2xl border p-4 text-sm">
              <div className="flex flex-wrap items-center gap-2">
                <p className="font-semibold">{application.businessName}</p>
                <span
                  className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-semibold capitalize ${
                    application.status === "pending"
                      ? "bg-amber-500/15 text-amber-700"
                      : application.status === "rejected"
                        ? "bg-destructive/10 text-destructive"
                        : "bg-emerald-500/15 text-emerald-700"
                  }`}
                >
                  {application.status}
                </span>
              </div>
              <p className="mt-1 line-clamp-2 text-muted-foreground">
                {application.businessDescription}
              </p>
              {application.rejectionReason && (
                <p className="mt-2 flex items-start gap-1.5 rounded-xl bg-destructive/10 p-2.5 text-xs text-destructive">
                  <ShieldAlert className="mt-0.5 size-3.5 shrink-0" />
                  Reason: {application.rejectionReason}
                </p>
              )}
            </div>
          ) : (
            !rejected && (
              <div className="rounded-2xl border p-4">
                <p className="text-sm font-semibold">What happens next?</p>
                <ol className="mt-3 space-y-2 text-sm text-muted-foreground">
                  <li className="flex gap-2">
                    <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-semibold text-primary">
                      1
                    </span>
                    An admin reviews your seller account details.
                  </li>
                  <li className="flex gap-2">
                    <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-semibold text-primary">
                      2
                    </span>
                    You get an in-app notification with the decision.
                  </li>
                  <li className="flex gap-2">
                    <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-semibold text-primary">
                      3
                    </span>
                    Once approved, you can create listings from this dashboard.
                  </li>
                </ol>
              </div>
            )
          )}

          <div className="flex flex-wrap justify-center gap-3">
            {rejected ? (
              <Button asChild className="rounded-full">
                <Link href="/dashboard/user/become-seller">
                  <RefreshCw className="size-4" /> Apply again
                </Link>
              </Button>
            ) : (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-secondary px-3 py-1.5 text-xs font-medium text-secondary-foreground">
                <BadgeCheck className="size-4 text-primary" /> You can still buy while you wait
              </span>
            )}
            <Button asChild variant="outline" className="rounded-full">
              <Link href="/listings">Browse listings</Link>
            </Button>
            <Button asChild variant="ghost" className="rounded-full">
              <Link href="/contact">
                <Mail className="size-4" /> Contact support
              </Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
