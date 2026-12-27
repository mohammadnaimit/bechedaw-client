"use client";

import { useCallback, useEffect, useState } from "react";
import { Check, ExternalLink, FileText, Inbox, X } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import api, { API_URL, getErrorMessage } from "@/lib/api";
import type { AdminApplication } from "@/lib/admin-types";
import { listingStatusBadgeClass } from "@/lib/admin-utils";

const FILTERS = ["pending", "approved", "rejected", "all"];

/**
 * Buyer-submitted seller applications (with NID/document upload). Embedded in
 * the admin "Sellers" page and still available at /dashboard/admin/applications.
 */
export default function SellerApplicationsPanel() {
  const [applications, setApplications] = useState<AdminApplication[]>([]);
  const [filter, setFilter] = useState("pending");
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState("");
  const [rejecting, setRejecting] = useState<AdminApplication | null>(null);
  const [reason, setReason] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const query = filter === "all" ? "" : `?status=${filter}`;
      const { data } = await api.get<{ applications: AdminApplication[] }>(
        `/api/seller-applications${query}`,
      );
      setApplications(data.applications);
    } catch (err) {
      toast.error("Could not load applications", { description: getErrorMessage(err) });
    } finally {
      setLoading(false);
    }
  }, [filter]);

  useEffect(() => {
    void load();
  }, [load]);

  async function review(app: AdminApplication, decision: "approved" | "rejected", why = "") {
    setBusyId(app._id);
    try {
      await api.patch(`/api/seller-applications/${app._id}`, {
        decision,
        rejectionReason: why,
      });
      toast.success(
        decision === "approved"
          ? "Application approved — user is now a seller"
          : "Application rejected — user notified",
      );
      setRejecting(null);
      setReason("");
      await load();
    } catch (err) {
      toast.error("Review failed", { description: getErrorMessage(err) });
    } finally {
      setBusyId("");
    }
  }

  function applicant(app: AdminApplication) {
    return typeof app.userId === "object" ? app.userId : null;
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {FILTERS.map((f) => (
          <Button
            key={f}
            size="sm"
            variant={filter === f ? "default" : "outline"}
            className="rounded-full capitalize"
            onClick={() => setFilter(f)}
          >
            {f}
          </Button>
        ))}
      </div>

      {loading ? (
        <div className="space-y-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="h-36 animate-pulse rounded-2xl bg-muted" />
          ))}
        </div>
      ) : applications.length === 0 ? (
        <Card className="rounded-2xl border-dashed">
          <CardContent className="flex flex-col items-center py-12 text-center">
            <span className="flex size-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
              <Inbox className="size-5" />
            </span>
            <p className="mt-3 text-sm text-muted-foreground">
              No {filter === "all" ? "" : filter} applications.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {applications.map((app) => {
            const user = applicant(app);
            return (
              <Card key={app._id} className="rounded-2xl">
                <CardContent className="flex flex-wrap gap-4 p-4">
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="font-bold">{app.businessName}</p>
                      <Badge
                        variant="outline"
                        className={`rounded-full capitalize ${listingStatusBadgeClass(app.status)}`}
                      >
                        {app.status}
                      </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      {user?.name ?? "Unknown"} · {user?.email}
                      {user?.phone ? ` · ${user.phone}` : ""}
                    </p>
                    <p className="whitespace-pre-wrap text-sm">{app.businessDescription}</p>
                    {app.status === "rejected" && app.rejectionReason && (
                      <p className="text-xs text-destructive">Reason: {app.rejectionReason}</p>
                    )}
                    <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
                      <a
                        href={`${API_URL}${app.nidOrDocument}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-primary underline-offset-4 hover:underline"
                      >
                        <FileText className="size-3.5" /> View document
                        <ExternalLink className="size-3" />
                      </a>
                      <span>Applied {new Date(app.createdAt).toLocaleDateString()}</span>
                    </div>
                  </div>

                  {app.status === "pending" && (
                    <div className="flex flex-wrap items-start gap-2">
                      <Button
                        size="sm"
                        className="rounded-full"
                        onClick={() => void review(app, "approved")}
                        disabled={busyId === app._id}
                      >
                        <Check className="size-4" /> Approve
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        className="rounded-full text-destructive hover:text-destructive"
                        onClick={() => {
                          setReason("");
                          setRejecting(app);
                        }}
                        disabled={busyId === app._id}
                      >
                        <X className="size-4" /> Reject
                      </Button>
                    </div>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      <Dialog open={!!rejecting} onOpenChange={(open) => !open && setRejecting(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Reject application</DialogTitle>
            <DialogDescription>
              The applicant stays a buyer and is notified with your reason. They can re-apply.
            </DialogDescription>
          </DialogHeader>
          <Textarea
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            rows={4}
            maxLength={500}
            placeholder="e.g. Please upload a clearer NID photo."
          />
          <DialogFooter>
            <Button variant="outline" onClick={() => setRejecting(null)}>
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={() => rejecting && void review(rejecting, "rejected", reason.trim())}
              disabled={!reason.trim() || (!!rejecting && busyId === rejecting._id)}
            >
              Reject application
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
