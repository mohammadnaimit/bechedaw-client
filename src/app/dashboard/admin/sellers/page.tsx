"use client";

import { useCallback, useEffect, useState } from "react";
import { Check, Eye, Search, ShieldCheck, Store, UserRound, X } from "lucide-react";
import { toast } from "sonner";
import SellerApplicationsPanel from "@/components/dashboard/seller-applications";
import UserDetailsDialog from "@/components/dashboard/user-details-dialog";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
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
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import api, { getErrorMessage } from "@/lib/api";
import type { AdminUser } from "@/lib/admin-types";
import { listingStatusBadgeClass } from "@/lib/admin-utils";
import { formatDate } from "@/lib/dashboard-types";
import { cn } from "@/lib/utils";

const STATUS_FILTERS = ["all", "pending", "approved", "rejected", "banned"] as const;
type StatusFilter = (typeof STATUS_FILTERS)[number];

function initials(name: string) {
  return name
    .split(" ")
    .map((part) => part[0])
    .filter(Boolean)
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

/**
 * Admin seller management. Two views:
 *  - Seller accounts: every seller-role account (pending / approved / rejected /
 *    banned) with approve, reject and ban actions.
 *  - Buyer applications: seller applications submitted from "Become a Seller"
 *    (NID document upload) — the same panel as /dashboard/admin/applications.
 */
export default function AdminSellersPage() {
  const [tab, setTab] = useState<"sellers" | "applications">("sellers");

  return (
    <div className="space-y-5">
      {/* View switch */}
      <div className="inline-flex rounded-full border bg-muted/50 p-1">
        <button
          type="button"
          onClick={() => setTab("sellers")}
          className={cn(
            "inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-sm font-medium transition",
            tab === "sellers"
              ? "bg-background text-foreground shadow-sm"
              : "text-muted-foreground hover:text-foreground",
          )}
        >
          <Store className="size-4" /> Seller accounts
        </button>
        <button
          type="button"
          onClick={() => setTab("applications")}
          className={cn(
            "inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-sm font-medium transition",
            tab === "applications"
              ? "bg-background text-foreground shadow-sm"
              : "text-muted-foreground hover:text-foreground",
          )}
        >
          <UserRound className="size-4" /> Buyer applications
        </button>
      </div>

      {tab === "sellers" ? <SellerAccountsPanel /> : <SellerApplicationsPanel />}
    </div>
  );
}

/** Every account with the seller role, filtered by approval state. */
function SellerAccountsPanel() {
  const [sellers, setSellers] = useState<AdminUser[]>([]);
  const [q, setQ] = useState("");
  const [status, setStatus] = useState<StatusFilter>("all");
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState("");
  const [detailsId, setDetailsId] = useState<string | null>(null);
  const [rejecting, setRejecting] = useState<AdminUser | null>(null);
  const [reason, setReason] = useState("");
  const [tick, setTick] = useState(0);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ role: "seller" });
      if (status === "banned") params.set("banned", "true");
      else if (status !== "all") params.set("sellerStatus", status);
      if (q.trim()) params.set("q", q.trim());
      const { data } = await api.get<{ users: AdminUser[] }>(`/api/users?${params.toString()}`);
      setSellers(data.users);
    } catch (err) {
      toast.error("Could not load sellers", { description: getErrorMessage(err) });
    } finally {
      setLoading(false);
    }
  }, [q, status]);

  useEffect(() => {
    const timer = setTimeout(() => void load(), 300);
    return () => clearTimeout(timer);
  }, [load, tick]);

  const reload = () => setTick((t) => t + 1);

  async function decide(user: AdminUser, decision: "approved" | "rejected", why = "") {
    setBusyId(user._id);
    try {
      await api.patch(`/api/users/${user._id}/seller-status`, {
        decision,
        ...(why ? { reason: why } : {}),
      });
      toast.success(
        decision === "approved"
          ? `${user.name} is now an approved seller`
          : `${user.name}'s seller request was rejected`,
      );
      setRejecting(null);
      setReason("");
      reload();
    } catch (err) {
      toast.error("Could not update seller status", { description: getErrorMessage(err) });
    } finally {
      setBusyId("");
    }
  }

  async function toggleBan(user: AdminUser) {
    const next = !user.isBanned;
    setBusyId(user._id);
    try {
      await api.patch(`/api/users/${user._id}/ban`, { isBanned: next });
      toast.success(next ? `${user.name} banned` : `${user.name} unbanned`);
      reload();
    } catch (err) {
      toast.error("Could not update account", { description: getErrorMessage(err) });
    } finally {
      setBusyId("");
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <div className="relative min-w-56 flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search seller name, email or phone…"
            className="rounded-full pl-9"
            aria-label="Search sellers"
          />
        </div>
        {STATUS_FILTERS.map((f) => (
          <Button
            key={f}
            size="sm"
            variant={status === f ? "default" : "outline"}
            className="rounded-full capitalize"
            onClick={() => setStatus(f)}
          >
            {f}
          </Button>
        ))}
      </div>

      {loading ? (
        <div className="space-y-2">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-20 animate-pulse rounded-2xl bg-muted" />
          ))}
        </div>
      ) : sellers.length === 0 ? (
        <Card className="rounded-2xl border-dashed">
          <CardContent className="py-12 text-center text-sm text-muted-foreground">
            No seller accounts match these filters.
          </CardContent>
        </Card>
      ) : (
        <Card className="rounded-2xl">
          <CardContent className="divide-y p-0">
            {sellers.map((seller) => (
              <div key={seller._id} className="flex flex-wrap items-center gap-3 p-4">
                <Avatar className="size-11 ring-2 ring-primary/10">
                  <AvatarImage src={seller.image || undefined} alt={seller.name} />
                  <AvatarFallback className="bg-primary/10 text-xs font-bold text-primary">
                    {initials(seller.name)}
                  </AvatarFallback>
                </Avatar>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-semibold">{seller.name}</p>
                    <Badge
                      variant="outline"
                      className={`rounded-full capitalize ${listingStatusBadgeClass(seller.sellerStatus ?? "pending")}`}
                    >
                      {seller.sellerStatus ?? "pending"}
                    </Badge>
                    {seller.isBanned && (
                      <Badge variant="destructive" className="rounded-full">
                        banned
                      </Badge>
                    )}
                  </div>
                  <p className="truncate text-sm text-muted-foreground">
                    {seller.email}
                    {seller.phone ? ` · ${seller.phone}` : ""}
                  </p>
                  <p className="truncate text-xs text-muted-foreground">
                    {seller.businessName ? `${seller.businessName} · ` : ""}
                    Joined {formatDate(seller.createdAt)}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <Button
                    size="sm"
                    variant="ghost"
                    className="rounded-full"
                    onClick={() => setDetailsId(seller._id)}
                  >
                    <Eye className="size-4" /> Details
                  </Button>
                  {seller.sellerStatus === "pending" && (
                    <>
                      <Button
                        size="sm"
                        className="rounded-full"
                        onClick={() => void decide(seller, "approved")}
                        disabled={busyId === seller._id}
                      >
                        <Check className="size-4" /> Approve
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        className="rounded-full text-destructive hover:text-destructive"
                        onClick={() => {
                          setReason("");
                          setRejecting(seller);
                        }}
                        disabled={busyId === seller._id}
                      >
                        <X className="size-4" /> Reject
                      </Button>
                    </>
                  )}
                  {seller.sellerStatus === "rejected" && (
                    <Button
                      size="sm"
                      className="rounded-full"
                      onClick={() => void decide(seller, "approved")}
                      disabled={busyId === seller._id}
                    >
                      <Check className="size-4" /> Approve
                    </Button>
                  )}
                  <Button
                    size="sm"
                    variant="outline"
                    className={cn(
                      "rounded-full",
                      !seller.isBanned && "text-destructive hover:text-destructive",
                    )}
                    onClick={() => void toggleBan(seller)}
                    disabled={busyId === seller._id}
                  >
                    {seller.isBanned ? (
                      <>
                        <ShieldCheck className="size-4" /> Unban
                      </>
                    ) : (
                      <>
                        <X className="size-4" /> Ban
                      </>
                    )}
                  </Button>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      <UserDetailsDialog userId={detailsId} onClose={() => setDetailsId(null)} />

      <Dialog open={!!rejecting} onOpenChange={(open) => !open && setRejecting(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Reject seller account</DialogTitle>
            <DialogDescription>
              {rejecting?.name} will be notified. They can apply again from the Become a Seller
              page. The reason is optional.
            </DialogDescription>
          </DialogHeader>
          <Textarea
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            rows={3}
            maxLength={500}
            placeholder="Reason (optional) e.g. incomplete business details."
          />
          <DialogFooter>
            <Button variant="outline" onClick={() => setRejecting(null)}>
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={() => rejecting && void decide(rejecting, "rejected", reason.trim())}
              disabled={!!rejecting && busyId === rejecting._id}
            >
              Reject seller
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
