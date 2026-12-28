"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { BadgeCheck, Clock, FileText, Store, Upload, XCircle } from "lucide-react";
import { toast } from "sonner";
import RequireAuth from "@/components/auth/require-auth";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import api, { getErrorMessage } from "@/lib/api";
import { useAuth } from "@/providers/auth-provider";

interface Application {
  _id: string;
  businessName: string;
  businessDescription: string;
  nidOrDocument: string;
  status: "pending" | "approved" | "rejected";
  rejectionReason: string;
  createdAt: string;
}

function StatusBanner({ application }: { application: Application }) {
  if (application.status === "pending") {
    return (
      <div className="flex items-start gap-3 rounded-lg border border-amber-500/40 bg-amber-500/10 p-4">
        <Clock className="mt-0.5 size-5 shrink-0 text-amber-600" />
        <div>
          <p className="font-medium">Application under review</p>
          <p className="text-sm text-muted-foreground">
            Our team is reviewing “{application.businessName}”. You will be notified as soon as
            a decision is made.
          </p>
        </div>
      </div>
    );
  }

  if (application.status === "approved") {
    return (
      <div className="flex items-start gap-3 rounded-lg border border-green-500/40 bg-green-500/10 p-4">
        <BadgeCheck className="mt-0.5 size-5 shrink-0 text-green-600" />
        <div>
          <p className="font-medium">You are an approved seller!</p>
          <p className="text-sm text-muted-foreground">
            Start creating listings from your seller dashboard.
          </p>
          <Button asChild size="sm" className="mt-2">
            <Link href="/dashboard/seller">Open seller dashboard</Link>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-start gap-3 rounded-lg border border-destructive/40 bg-destructive/10 p-4">
      <XCircle className="mt-0.5 size-5 shrink-0 text-destructive" />
      <div>
        <p className="font-medium">Application rejected</p>
        <p className="text-sm text-muted-foreground">
          {application.rejectionReason || "No reason provided."} You can fix the issue and
          apply again below.
        </p>
      </div>
    </div>
  );
}

function BecomeSellerForm() {
  const router = useRouter();
  const { refresh } = useAuth();

  const [application, setApplication] = useState<Application | null>(null);
  const [loading, setLoading] = useState(true);
  const [businessName, setBusinessName] = useState("");
  const [businessDescription, setBusinessDescription] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [pending, setPending] = useState(false);

  const loadApplication = useCallback(async () => {
    try {
      const { data } = await api.get<{ application: Application | null }>(
        "/api/seller-applications/me",
      );
      setApplication(data.application);
    } catch {
      setApplication(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadApplication();
  }, [loadApplication]);

  // Already-approved sellers belong in the seller dashboard.
  useEffect(() => {
    if (application?.status === "approved") {
      router.replace("/dashboard/seller");
    }
  }, [application, router]);

  const canApply = !application || application.status === "rejected";

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (!file) {
      toast.error("Please attach your NID or supporting document.");
      return;
    }

    setPending(true);
    try {
      const form = new FormData();
      form.append("businessName", businessName.trim());
      form.append("businessDescription", businessDescription.trim());
      form.append("document", file);

      await api.post("/api/seller-applications", form);
      toast.success("Application submitted!", {
        description: "We will review it shortly and notify you.",
      });
      await loadApplication();
      await refresh();
    } catch (error) {
      toast.error("Could not submit application", { description: getErrorMessage(error) });
    } finally {
      setPending(false);
    }
  }

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="h-20 animate-pulse rounded-lg bg-muted" />
        <div className="h-64 animate-pulse rounded-xl bg-muted" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {application && <StatusBanner application={application} />}

      {canApply && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Store className="size-5 text-primary" /> Upgrade to a seller account
            </CardTitle>
            <CardDescription>
              Tell us about your business and upload your NID or an official document. An
              admin will review your application.
            </CardDescription>
          </CardHeader>

          <form onSubmit={handleSubmit}>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="businessName">Business name</Label>
                <Input
                  id="businessName"
                  value={businessName}
                  onChange={(e) => setBusinessName(e.target.value)}
                  placeholder="e.g. Shamim Gadgets"
                  required
                  minLength={2}
                  maxLength={80}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="businessDescription">Business description</Label>
                <Textarea
                  id="businessDescription"
                  value={businessDescription}
                  onChange={(e) => setBusinessDescription(e.target.value)}
                  rows={4}
                  placeholder="What do you sell, and what makes your shop trustworthy?"
                  required
                  minLength={20}
                  maxLength={2000}
                />
                <p className="text-xs text-muted-foreground">
                  Minimum 20 characters.
                </p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="document">NID / supporting document</Label>
                <div className="flex items-center gap-3">
                  <Input
                    id="document"
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/gif,application/pdf"
                    onChange={(e) => setFile(e.target.files?.[0] ?? null)}
                    required
                  />
                </div>
                <p className="flex items-center gap-1 text-xs text-muted-foreground">
                  <FileText className="size-3.5" /> JPEG, PNG, WEBP, GIF or PDF — max 5 MB.
                </p>
              </div>
            </CardContent>

            <CardFooter>
              <Button type="submit" disabled={pending} className="w-full sm:w-auto">
                <Upload className="mr-1 size-4" />
                {pending ? "Submitting…" : "Submit application"}
              </Button>
            </CardFooter>
          </form>
        </Card>
      )}
    </div>
  );
}

export default function BecomeSellerPage() {
  return (
    <RequireAuth>
      <div className="mx-auto max-w-2xl px-4 py-10">
        <h1 className="text-2xl font-bold tracking-tight">Become a Seller</h1>
        <p className="mt-1 text-muted-foreground">
          Sell to the community in four steps: apply, get approved, list your product, start
          earning.
        </p>
        <div className="mt-6">
          <BecomeSellerForm />
        </div>
      </div>
    </RequireAuth>
  );
}
