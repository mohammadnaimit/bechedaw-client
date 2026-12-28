"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowLeft, CheckCircle2, Download, Loader2, Printer, ReceiptText, ShoppingBag } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import api, { getErrorMessage } from "@/lib/api";
import {
  formatDate,
  formatDateTime,
  formatTaka,
  shortOrderId,
  type OrderDetailsResponse,
  type OrderPaymentRecord,
} from "@/lib/dashboard-types";

/**
 * Printable payment receipt for a paid order. "Print / Save as PDF" opens the
 * browser print dialog; global print styles hide the site chrome so only the
 * receipt sheet is printed.
 */
export default function ReceiptView({ orderId }: { orderId: string }) {
  const [data, setData] = useState<OrderDetailsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [pdfBusy, setPdfBusy] = useState(false);

  useEffect(() => {
    let active = true;
    void (async () => {
      try {
        const response = await api.get<OrderDetailsResponse>(`/api/orders/${orderId}`);
        if (active) setData(response.data);
      } catch (err) {
        if (active) setError(getErrorMessage(err));
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [orderId]);

  if (loading) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-10">
        <div className="h-[520px] animate-pulse rounded-2xl bg-muted" />
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="mx-auto flex max-w-lg flex-col items-center px-4 py-20 text-center">
        <div className="flex size-16 items-center justify-center rounded-full bg-muted">
          <ReceiptText className="size-8 text-muted-foreground" />
        </div>
        <h1 className="mt-4 text-2xl font-bold">Receipt unavailable</h1>
        <p className="mt-2 text-sm text-muted-foreground">{error || "Order not found."}</p>
        <Button asChild className="mt-6">
          <Link href="/dashboard/user/orders">Back to my orders</Link>
        </Button>
      </div>
    );
  }

  const { order, payments } = data;
  const buyer = typeof order.buyerId === "object" && order.buyerId ? order.buyerId : null;
  const seller = typeof order.sellerId === "object" && order.sellerId ? order.sellerId : null;
  const sellerName = seller?.businessName || seller?.name || "Seller";
  const paid: OrderPaymentRecord | undefined =
    payments.find((p) => p.status === "paid") ?? payments[0];
  const receiptNo = `BCD-${shortOrderId(order._id)}`;

  /** Downloads a real .pdf of the receipt (jsPDF, loaded on demand). */
  async function downloadPdf() {
    if (!paid || pdfBusy) return;
    setPdfBusy(true);
    try {
      const { jsPDF } = await import("jspdf");
      const doc = new jsPDF({ unit: "mm", format: "a4" });
      const pageWidth = 210;
      const margin = 18;
      let y = 0;

      // Header band
      doc.setFillColor(24, 24, 32);
      doc.rect(0, 0, pageWidth, 34, "F");
      doc.setTextColor(255, 255, 255);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(18);
      doc.text("Bechedaw.com", margin, 15);
      doc.setFont("helvetica", "normal");
      doc.setFontSize(9);
      doc.setTextColor(180, 180, 190);
      doc.text("Community Buy & Sell Marketplace", margin, 21);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(14);
      doc.setTextColor(240, 180, 60);
      doc.text("Payment Receipt", pageWidth - margin, 15, { align: "right" });
      doc.setFont("courier", "normal");
      doc.setFontSize(9);
      doc.setTextColor(200, 200, 210);
      doc.text(receiptNo, pageWidth - margin, 21, { align: "right" });

      y = 46;
      const label = (text: string, value: string, x: number, width: number) => {
        doc.setFont("helvetica", "bold");
        doc.setFontSize(7.5);
        doc.setTextColor(130, 130, 140);
        doc.text(text.toUpperCase(), x, y);
        doc.setFont("helvetica", "normal");
        doc.setFontSize(10);
        doc.setTextColor(30, 30, 40);
        doc.text(doc.splitTextToSize(value, width), x, y + 5);
      };

      // Meta row
      label("Receipt date", formatDate(paid.createdAt), margin, 55);
      label("Order reference", `#${shortOrderId(order._id)}`, margin + 65, 45);
      label("Status", "PAID", margin + 130, 40);
      y += 18;

      doc.setDrawColor(225, 225, 230);
      doc.line(margin, y, pageWidth - margin, y);
      y += 8;

      // Billed to / sold by
      label(
        "Billed to",
        [buyer?.name || "Buyer", buyer?.email, order.shippingAddress]
          .filter(Boolean)
          .join("\n"),
        margin,
        80,
      );
      label(
        "Sold by",
        [sellerName, seller?.name, seller?.email].filter(Boolean).join("\n"),
        margin + 100,
        75,
      );
      y += 30;

      // Item table
      doc.setFillColor(246, 246, 248);
      doc.rect(margin, y, pageWidth - margin * 2, 9, "F");
      doc.setFont("helvetica", "bold");
      doc.setFontSize(8);
      doc.setTextColor(110, 110, 120);
      doc.text("DESCRIPTION", margin + 3, y + 6);
      doc.text("QTY", pageWidth - margin - 42, y + 6);
      doc.text("AMOUNT", pageWidth - margin - 3, y + 6, { align: "right" });
      y += 9;

      doc.setTextColor(30, 30, 40);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(10);
      doc.text(doc.splitTextToSize(order.listingTitle, 100), margin + 3, y + 7);
      doc.setFont("helvetica", "normal");
      doc.setFontSize(9);
      doc.setTextColor(110, 110, 120);
      doc.text(`Order placed ${formatDate(order.createdAt)}`, margin + 3, y + 13);
      doc.setTextColor(30, 30, 40);
      doc.text("1", pageWidth - margin - 40, y + 7);
      doc.setFont("helvetica", "bold");
      doc.text(formatTaka(order.amount), pageWidth - margin - 3, y + 7, { align: "right" });
      y += 20;

      doc.setDrawColor(225, 225, 230);
      doc.line(margin, y, pageWidth - margin, y);
      y += 8;
      doc.setFont("helvetica", "bold");
      doc.setFontSize(11);
      doc.setTextColor(30, 30, 40);
      doc.text("Total paid", pageWidth - margin - 45, y);
      doc.setFontSize(13);
      doc.text(formatTaka(paid.amount || order.amount), pageWidth - margin - 3, y, {
        align: "right",
      });
      y += 14;

      // Payment info
      doc.setFillColor(246, 246, 248);
      doc.rect(margin, y, pageWidth - margin * 2, 24, "F");
      const info = [
        ["Payment method", String(paid.method ?? "").toUpperCase()],
        ["Transaction ID", paid.transactionId],
        ["Paid on", formatDateTime(paid.createdAt)],
      ];
      info.forEach(([heading, value], index) => {
        const x = margin + 5 + index * 58;
        doc.setFont("helvetica", "bold");
        doc.setFontSize(7.5);
        doc.setTextColor(130, 130, 140);
        doc.text(heading.toUpperCase(), x, y + 8);
        doc.setFont("courier", "normal");
        doc.setFontSize(8.5);
        doc.setTextColor(30, 30, 40);
        doc.text(doc.splitTextToSize(value, 50), x, y + 15);
      });
      y += 34;

      doc.setFont("helvetica", "normal");
      doc.setFontSize(8);
      doc.setTextColor(130, 130, 140);
      doc.text(
        doc.splitTextToSize(
          `Thank you for shopping with your community. Questions about this payment? Contact support@bechedaw.com with reference ${receiptNo}.`,
          pageWidth - margin * 2,
        ),
        margin,
        y,
        { align: "center" },
      );

      doc.save(`${receiptNo}.pdf`);
    } catch (err) {
      toast.error("Could not create the PDF", { description: getErrorMessage(err) });
    } finally {
      setPdfBusy(false);
    }
  }

  if (order.paymentStatus !== "paid" || !paid) {
    return (
      <div className="mx-auto flex max-w-lg flex-col items-center px-4 py-20 text-center">
        <div className="flex size-16 items-center justify-center rounded-full bg-amber-500/10">
          <ReceiptText className="size-8 text-amber-600" />
        </div>
        <h1 className="mt-4 text-2xl font-bold">Receipt not available yet</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          A receipt is generated automatically once the payment for this order is confirmed.
        </p>
        <div className="mt-6 flex gap-3">
          <Button variant="outline" asChild>
            <Link href={`/dashboard/user/orders/${order._id}`}>Back to order</Link>
          </Button>
          <Button asChild>
            <Link href="/dashboard/user/orders">My orders</Link>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      {/* Toolbar (hidden when printing) */}
      <div className="no-print mb-5 flex flex-wrap items-center justify-between gap-3">
        <Link
          href={`/dashboard/user/orders/${order._id}`}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="size-4" /> Back to order
        </Link>
        <div className="flex gap-2">
          <Button
            variant="outline"
            onClick={() => void downloadPdf()}
            disabled={pdfBusy}
            className="rounded-full"
          >
            {pdfBusy ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <Download className="size-4" />
            )}
            Download PDF
          </Button>
          <Button onClick={() => window.print()} className="rounded-full">
            <Printer className="size-4" /> Print
          </Button>
        </div>
      </div>

      {/* Receipt sheet */}
      <article className="print-sheet overflow-hidden rounded-2xl border border-border bg-white text-slate-900 shadow-xl shadow-primary/5">
        {/* Header band */}
        <div className="flex flex-wrap items-start justify-between gap-4 bg-brand-ink px-7 py-6 text-white">
          <div className="flex items-center gap-3">
            <span className="flex size-10 items-center justify-center rounded-xl bg-white/10 text-saffron">
              <ShoppingBag className="size-5" />
            </span>
            <div>
              <p className="text-lg font-bold leading-tight">Bechedaw.com</p>
              <p className="text-xs text-white/60">Community Buy &amp; Sell Marketplace</p>
            </div>
          </div>
          <div className="text-right">
            <p className="font-serif text-2xl italic text-saffron">Payment Receipt</p>
            <p className="mt-0.5 font-mono text-xs text-white/70">{receiptNo}</p>
          </div>
        </div>

        <div className="space-y-6 px-7 py-7">
          {/* Meta */}
          <div className="grid gap-5 sm:grid-cols-3">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                Receipt date
              </p>
              <p className="mt-1 text-sm font-medium">{formatDate(paid.createdAt)}</p>
            </div>
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                Order reference
              </p>
              <p className="mt-1 font-mono text-sm font-medium">#{shortOrderId(order._id)}</p>
            </div>
            <div className="sm:text-right">
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold uppercase tracking-wide text-emerald-700 ring-1 ring-emerald-200">
                <CheckCircle2 className="size-3.5" /> Paid
              </span>
            </div>
          </div>

          <div className="grid gap-5 border-t border-slate-200 pt-5 sm:grid-cols-2">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                Billed to
              </p>
              <p className="mt-1 text-sm font-semibold">{buyer?.name || "Buyer"}</p>
              {buyer?.email && <p className="text-sm text-slate-600">{buyer.email}</p>}
              <p className="mt-1 whitespace-pre-wrap text-sm text-slate-600">
                {order.shippingAddress}
              </p>
            </div>
            <div className="sm:text-right">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                Sold by
              </p>
              <p className="mt-1 text-sm font-semibold">{sellerName}</p>
              {seller?.name && seller?.businessName && (
                <p className="text-sm text-slate-600">{seller.name}</p>
              )}
              {seller?.email && <p className="text-sm text-slate-600">{seller.email}</p>}
            </div>
          </div>

          {/* Item table */}
          <div className="overflow-x-auto rounded-xl border border-slate-200">
            <table className="w-full min-w-[26rem] text-left text-sm">
              <thead className="bg-slate-50 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="whitespace-nowrap px-4 py-3">Description</th>
                  <th className="whitespace-nowrap px-4 py-3 text-center">Qty</th>
                  <th className="whitespace-nowrap px-4 py-3 text-right">Amount</th>
                </tr>
              </thead>
              <tbody>
                <tr className="border-t border-slate-200">
                  <td className="px-4 py-4">
                    <p className="font-semibold">{order.listingTitle}</p>
                    <p className="mt-0.5 text-xs text-slate-500">
                      Order placed {formatDate(order.createdAt)}
                      {order.status === "delivered"
                        ? ` · Delivered ${formatDate(order.updatedAt ?? order.createdAt)}`
                        : ""}
                    </p>
                  </td>
                  <td className="px-4 py-4 text-center">1</td>
                  <td className="px-4 py-4 text-right font-medium">{formatTaka(order.amount)}</td>
                </tr>
              </tbody>
              <tfoot className="border-t border-slate-200 bg-slate-50">
                <tr>
                  <td colSpan={2} className="px-4 py-3 text-right text-sm font-semibold">
                    Total paid
                  </td>
                  <td className="px-4 py-3 text-right text-base font-extrabold">
                    {formatTaka(paid.amount || order.amount)}
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>

          {/* Payment info */}
          <div className="grid gap-3 rounded-xl bg-slate-50 p-4 text-sm sm:grid-cols-3">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                Payment method
              </p>
              <p className="mt-1 font-medium capitalize">{paid.method}</p>
            </div>
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                Transaction ID
              </p>
              <p className="mt-1 break-all font-mono text-xs font-medium">{paid.transactionId}</p>
            </div>
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                Paid on
              </p>
              <p className="mt-1 font-medium">{formatDateTime(paid.createdAt)}</p>
            </div>
          </div>

          <p className="border-t border-slate-200 pt-4 text-center text-xs text-slate-500">
            Thank you for shopping with your community. Questions about this payment? Contact
            support@bechedaw.com with reference {receiptNo}.
          </p>
        </div>
      </article>
    </div>
  );
}
