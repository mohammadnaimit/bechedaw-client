"use client";

import { useCallback, useEffect, useState } from "react";
import { Ban, Search, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import api, { getErrorMessage } from "@/lib/api";
import type { AdminUser } from "@/lib/admin-types";
import { formatDate } from "@/lib/dashboard-types";

const ROLE_STYLE: Record<string, string> = {
  admin: "border-violet-500/40 bg-violet-500/10 text-violet-700 dark:text-violet-400",
  seller: "border-sky-500/40 bg-sky-500/10 text-sky-700 dark:text-sky-400",
  user: "border-muted-foreground/30 bg-muted text-muted-foreground",
};

export default function AdminUsersPage() {
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [q, setQ] = useState("");
  const [role, setRole] = useState("all");
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState("");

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
    const t = setTimeout(() => void load(), 300);
    return () => clearTimeout(t);
  }, [load]);

  async function toggleBan(user: AdminUser) {
    const next = !user.isBanned;
    if (
      next &&
      !window.confirm(`Ban ${user.name} (${user.email})? They will be locked out immediately.`)
    ) {
      return;
    }
    setBusyId(user._id);
    try {
      await api.patch(`/api/users/${user._id}/ban`, { isBanned: next });
      toast.success(next ? `${user.name} banned` : `${user.name} unbanned`);
      await load();
    } catch (err) {
      toast.error("Could not update user", { description: getErrorMessage(err) });
    } finally {
      setBusyId("");
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <div className="relative min-w-56 flex-1">
          <Search className="absolute left-2.5 top-2.5 size-4 text-muted-foreground" />
          <Input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search name, email or phone…"
            className="pl-8"
          />
        </div>
        {["all", "user", "seller", "admin"].map((r) => (
          <Button
            key={r}
            size="sm"
            variant={role === r ? "default" : "outline"}
            onClick={() => setRole(r)}
          >
            {r}
          </Button>
        ))}
      </div>

      {loading ? (
        <div className="space-y-2">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="h-16 animate-pulse rounded-xl bg-muted" />
          ))}
        </div>
      ) : users.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center text-sm text-muted-foreground">
            No users match your search.
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardContent className="divide-y p-0">
            {users.map((user) => (
              <div key={user._id} className="flex flex-wrap items-center gap-3 p-4">
                <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-muted text-sm font-semibold uppercase">
                  {user.name.slice(0, 2)}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-medium">{user.name}</p>
                    <Badge variant="outline" className={ROLE_STYLE[user.role] ?? ""}>
                      {user.role}
                    </Badge>
                    {user.sellerStatus && (
                      <span className="text-xs text-muted-foreground">
                        seller: {user.sellerStatus}
                      </span>
                    )}
                    {user.isBanned && (
                      <Badge variant="destructive">banned</Badge>
                    )}
                  </div>
                  <p className="text-sm text-muted-foreground">
                    {user.email}
                    {user.phone ? ` · ${user.phone}` : ""}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {user.businessName ? `${user.businessName} · ` : ""}
                    Joined {formatDate(user.createdAt)}
                  </p>
                </div>
                <Button
                  size="sm"
                  variant={user.isBanned ? "outline" : "outline"}
                  className={user.isBanned ? "" : "text-destructive"}
                  onClick={() => void toggleBan(user)}
                  disabled={busyId === user._id || user.role === "admin"}
                >
                  {user.isBanned ? (
                    <>
                      <ShieldCheck className="mr-1 size-4" /> Unban
                    </>
                  ) : (
                    <>
                      <Ban className="mr-1 size-4" /> Ban
                    </>
                  )}
                </Button>
              </div>
            ))}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
