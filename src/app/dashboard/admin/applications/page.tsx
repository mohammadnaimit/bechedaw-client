"use client";

import { useCallback, useEffect, useState } from "react";
import { Check, ExternalLink, FileText, X } from "lucide-react";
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

const FILTERS = ["pending", "approved", "rejected", "all"];
const STATUS_STYLE: Record<string, string> = {
  pending: "border-amber-500/40 bg-amber-500/10 text-amber-700 dark:text-amber-400",
  approved: "border-green-500/40 bg-green-500/10 text-green-700 dark:text-green-400",
  rejected: "border-destructive/40 bg-destructive/10 text-destructive",
};

export default function SellerApplicationsPage() {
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
            onClick={() => setFilter(f)}
          >
            {f}
          </Button>
        ))}
      </div>

      {loading ? (
        <div className="space-y-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="h-36 animate-pulse rounded-xl bg-muted" />
          ))}
        </div>
      ) : applications.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center text-sm text-muted-foreground">
            No {filter === "all" ? "" : filter} applications.
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {applications.map((app) => {
            const user = applicant(app);
            return (
              <Card key={app._id}>
                <CardContent className="flex flex-wrap gap-4 p-4">
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="font-medium">{app.businessName}</p>
                      <Badge variant="outline" className={STATUS_STYLE[app.status]}>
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
                        onClick={() => void review(app, "approved")}
                        disabled={busyId === app._id}
                      >
                        <Check className="mr-1 size-4" /> Approve
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        className="text-destructive"
                        onClick={() => {
                          setReason("");
                          setRejecting(app);
                        }}
                        disabled={busyId === app._id}
                      >
                        <X className="mr-1 size-4" /> Reject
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
