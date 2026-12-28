"use client";

import { useCallback, useEffect, useState } from "react";
import { CheckCircle2, Clock, CreditCard, ReceiptText, RotateCcw, XCircle } from "lucide-react";
import { OrderStatusBadge } from "@/components/dashboard/status-badge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import api, { getErrorMessage } from "@/lib/api";
import type { AdminPayment } from "@/lib/admin-types";
import { paymentRecordBadgeClass } from "@/lib/admin-utils";
import { formatDateTime, formatTaka, shortOrderId } from "@/lib/dashboard-types";

const FILTERS = ["all", "paid", "pending", "failed", "refunded"] as const;

/**
 * Admin transactions: every payment record created by Stripe Checkout
 * (GET /api/payments). Shows totals per status and links each transaction to
 * its order.
 */
export default function AdminTransactionsPage() {
  const [all, setAll] = useState<AdminPayment[]>([]);
  const [rows, setRows] = useState<AdminPayment[]>([]);
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [allRes, filteredRes] = await Promise.all([
        api.get<{ payments: AdminPayment[] }>("/api/payments"),
        filter === "all"
          ? Promise.resolve(null)
          : api.get<{ payments: AdminPayment[] }>(`/api/payments?status=${filter}`),
      ]);
      setAll(allRes.data.payments);
      setRows(filteredRes ? filteredRes.data.payments : allRes.data.payments);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [filter]);

  useEffect(() => {
    void load();
  }, [load]);

  const count = (status: string) => all.filter((p) => p.status === status).length;
  const paidTotal = all.filter((p) => p.status === "paid").reduce((sum, p) => sum + p.amount, 0);

  const summary = [
    { label: "Paid volume", value: formatTaka(paidTotal), hint: `${count("paid")} paid`, icon: CheckCircle2, tone: "text-emerald-600 bg-emerald-500/10" },
    { label: "Pending", value: String(count("pending")), hint: "Checkout started, not paid", icon: Clock, tone: "text-amber-600 bg-amber-500/10" },
    { label: "Failed", value: String(count("failed")), hint: "Unsuccessful attempts", icon: XCircle, tone: "text-destructive bg-destructive/10" },
    { label: "Refunded", value: String(count("refunded")), hint: "Returned to buyers", icon: RotateCcw, tone: "text-violet-600 bg-violet-500/10" },
  ];

  return (
    <div className="space-y-5">
      {/* Summary */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {summary.map((item) => (
          <Card key={item.label} className="rounded-2xl">
            <CardContent className="flex items-center gap-4 p-5">
              <span className={`flex size-11 shrink-0 items-center justify-center rounded-xl ${item.tone}`}>
                <item.icon className="size-5" />
              </span>
              <div className="min-w-0">
                <p className="truncate text-sm text-muted-foreground">{item.label}</p>
                <p className="text-xl font-extrabold tracking-tight">{item.value}</p>
                <p className="truncate text-xs text-muted-foreground">{item.hint}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="flex flex-wrap items-center gap-2">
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
        <span className="ml-auto text-sm text-muted-foreground">
          {rows.length} transaction{rows.length === 1 ? "" : "s"}
        </span>
      </div>

      {error ? (
        <div className="rounded-xl border border-destructive/40 bg-destructive/10 p-4 text-sm">
          {error}
        </div>
      ) : loading ? (
        <div className="space-y-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="h-20 animate-pulse rounded-2xl bg-muted" />
          ))}
        </div>
      ) : rows.length === 0 ? (
        <Card className="rounded-2xl border-dashed">
          <CardContent className="flex flex-col items-center py-12 text-center">
            <span className="flex size-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
              <ReceiptText className="size-5" />
            </span>
            <p className="mt-3 text-sm text-muted-foreground">
              No {filter === "all" ? "" : filter} transactions recorded yet.
            </p>
          </CardContent>
        </Card>
      ) : (
        <Card className="rounded-2xl">
          <CardContent className="divide-y p-0">
            {rows.map((payment) => {
              const order = typeof payment.orderId === "object" && payment.orderId ? payment.orderId : null;
              return (
                <div key={payment._id} className="flex flex-wrap items-center gap-4 p-4">
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                    <CreditCard className="size-5" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-semibold">
                      {order?.listingTitle || "Order payment"}
                    </p>
                    <p className="truncate font-mono text-xs text-muted-foreground" title={payment.transactionId}>
                      {payment.transactionId}
                    </p>
                    <p className="mt-0.5 flex flex-wrap items-center gap-x-2 text-xs text-muted-foreground">
                      <span>{formatDateTime(payment.createdAt)}</span>
                      <span>·</span>
                      <span className="capitalize">{payment.method}</span>
                      {order && (
                        <>
                          <span>·</span>
                          <span>Order #{shortOrderId(order._id)}</span>
                        </>
                      )}
                    </p>
                  </div>
                  {order?.status && <OrderStatusBadge status={order.status} />}
                  <Badge
                    variant="outline"
                    className={`rounded-full capitalize ${paymentRecordBadgeClass(payment.status)}`}
                  >
                    {payment.status}
                  </Badge>
                  <p className="w-28 shrink-0 text-right font-extrabold">{formatTaka(payment.amount)}</p>
                </div>
              );
            })}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
