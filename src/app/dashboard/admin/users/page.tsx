"use client";

import { useCallback, useEffect, useState } from "react";
import { Ban, Check, Eye, Search, ShieldCheck, Store, X } from "lucide-react";
import { toast } from "sonner";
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

const ROLE_STYLE: Record<string, string> = {
  admin: "border-violet-500/40 bg-violet-500/10 text-violet-700 dark:text-violet-400",
  seller: "border-sky-500/40 bg-sky-500/10 text-sky-700 dark:text-sky-400",
  user: "border-muted-foreground/30 bg-muted text-muted-foreground",
};

const ROLE_FILTERS = ["all", "user", "seller", "admin"];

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
 * Admin user management: search by name/email/phone, filter by role, view
 * account activity, promote buyers to sellers, approve/reject pending seller
 * accounts and ban/unban users.
 */
export default function AdminUsersPage() {
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [q, setQ] = useState("");
  const [role, setRole] = useState("all");
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState("");
  const [detailsId, setDetailsId] = useState<string | null>(null);
  const [rejecting, setRejecting] = useState<AdminUser | null>(null);
  const [reason, setReason] = useState("");
  const [tick, setTick] = useState(0);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (q.trim()) params.set("q", q.trim());
      if (role !== "all") params.set("role", role);
      const { data } = await api.get<{ users: AdminUser[] }>(
        `/api/users?${params.toString()}`,
      );
      setUsers(data.users);
    } catch (err) {
      toast.error("Could not load users", { description: getErrorMessage(err) });
    } finally {
      setLoading(false);
    }
  }, [q, role]);

  // Debounce the search input slightly.
  useEffect(() => {
    const timer = setTimeout(() => void load(), 300);
    return () => clearTimeout(timer);
  }, [load, tick]);

  const reload = () => setTick((t) => t + 1);

  async function toggleBan(user: AdminUser) {
    const next = !user.isBanned;
    setBusyId(user._id);
    try {
      await api.patch(`/api/users/${user._id}/ban`, { isBanned: next });
      toast.success(next ? `${user.name} banned` : `${user.name} unbanned`);
      reload();
    } catch (err) {
      toast.error("Could not update user", { description: getErrorMessage(err) });
    } finally {
      setBusyId("");
    }
  }

  async function approveSeller(user: AdminUser) {
    setBusyId(user._id);
    try {
      await api.patch(`/api/users/${user._id}/seller-status`, { decision: "approved" });
      toast.success(
        user.role === "user"
          ? `${user.name} is now an approved seller`
          : `${user.name}'s seller account approved`,
      );
      reload();
    } catch (err) {
      toast.error("Could not update seller status", { description: getErrorMessage(err) });
    } finally {
      setBusyId("");
    }
  }

  async function rejectSeller() {
    if (!rejecting) return;
    setBusyId(rejecting._id);
    try {
      await api.patch(`/api/users/${rejecting._id}/seller-status`, {
        decision: "rejected",
        ...(reason.trim() ? { reason: reason.trim() } : {}),
      });
      toast.success(`${rejecting.name}'s seller account was rejected`);
      setRejecting(null);
      setReason("");
      reload();
    } catch (err) {
      toast.error("Could not reject seller", { description: getErrorMessage(err) });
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
            placeholder="Search name, email or phone…"
            className="rounded-full pl-9"
            aria-label="Search users"
          />
        </div>
        {ROLE_FILTERS.map((r) => (
          <Button
            key={r}
            size="sm"
            variant={role === r ? "default" : "outline"}
            className="rounded-full capitalize"
            onClick={() => setRole(r)}
          >
            {r === "user" ? "buyers" : `${r}s`}
          </Button>
        ))}
      </div>

      {loading ? (
        <div className="space-y-2">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="h-20 animate-pulse rounded-2xl bg-muted" />
          ))}
        </div>
      ) : users.length === 0 ? (
        <Card className="rounded-2xl border-dashed">
          <CardContent className="py-12 text-center text-sm text-muted-foreground">
            No users match your search.
          </CardContent>
        </Card>
      ) : (
        <Card className="rounded-2xl">
          <CardContent className="divide-y p-0">
            {users.map((user) => {
              const pendingSeller = user.role === "seller" && user.sellerStatus === "pending";
              return (
                <div key={user._id} className="flex flex-wrap items-center gap-3 p-4">
                  <Avatar className="size-11 ring-2 ring-primary/10">
                    <AvatarImage src={user.image || undefined} alt={user.name} />
                    <AvatarFallback className="bg-primary/10 text-xs font-bold text-primary">
                      {initials(user.name)}
                    </AvatarFallback>
                  </Avatar>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="font-semibold">{user.name}</p>
                      <Badge variant="outline" className={`rounded-full capitalize ${ROLE_STYLE[user.role] ?? ""}`}>
                        {user.role}
                      </Badge>
                      {user.role === "seller" && user.sellerStatus && (
                        <Badge
                          variant="outline"
                          className={`rounded-full capitalize ${listingStatusBadgeClass(user.sellerStatus)}`}
                        >
                          {user.sellerStatus}
                        </Badge>
                      )}
                      {user.isBanned && (
                        <Badge variant="destructive" className="rounded-full">
                          banned
                        </Badge>
                      )}
                    </div>
                    <p className="truncate text-sm text-muted-foreground">
                      {user.email}
                      {user.phone ? ` · ${user.phone}` : ""}
                    </p>
                    <p className="truncate text-xs text-muted-foreground">
                      {user.businessName ? `${user.businessName} · ` : ""}
                      Joined {formatDate(user.createdAt)}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <Button
                      size="sm"
                      variant="ghost"
                      className="rounded-full"
                      onClick={() => setDetailsId(user._id)}
                    >
                      <Eye className="size-4" /> Details
                    </Button>

                    {user.role === "user" && (
                      <Button
                        size="sm"
                        variant="outline"
                        className="rounded-full border-primary/30 text-primary hover:text-primary"
                        onClick={() => void approveSeller(user)}
                        disabled={busyId === user._id}
                      >
                        <Store className="size-4" /> Promote to seller
                      </Button>
                    )}

                    {pendingSeller && (
                      <>
                        <Button
                          size="sm"
                          className="rounded-full"
                          onClick={() => void approveSeller(user)}
                          disabled={busyId === user._id}
                        >
                          <Check className="size-4" /> Approve
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          className="rounded-full text-destructive hover:text-destructive"
                          onClick={() => {
                            setReason("");
                            setRejecting(user);
                          }}
                          disabled={busyId === user._id}
                        >
                          <X className="size-4" /> Reject
                        </Button>
                      </>
                    )}

                    <Button
                      size="sm"
                      variant="outline"
                      className={cn(
                        "rounded-full",
                        !user.isBanned && "text-destructive hover:text-destructive",
                      )}
                      onClick={() => void toggleBan(user)}
                      disabled={busyId === user._id || user.role === "admin"}
                    >
                      {user.isBanned ? (
                        <>
                          <ShieldCheck className="size-4" /> Unban
                        </>
                      ) : (
                        <>
                          <Ban className="size-4" /> Ban
                        </>
                      )}
                    </Button>
                  </div>
                </div>
              );
            })}
          </CardContent>
        </Card>
      )}

      <UserDetailsDialog userId={detailsId} onClose={() => setDetailsId(null)} />

      <Dialog open={!!rejecting} onOpenChange={(open) => !open && setRejecting(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Reject seller account</DialogTitle>
            <DialogDescription>
              {rejecting?.name} will stay a buyer and be notified. The reason is optional.
            </DialogDescription>
          </DialogHeader>
          <Textarea
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            rows={3}
            maxLength={500}
            placeholder="Reason (optional)"
          />
          <DialogFooter>
            <Button variant="outline" onClick={() => setRejecting(null)}>
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={() => void rejectSeller()}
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
