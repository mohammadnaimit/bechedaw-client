import {
  CheckCircle2,
  Clock,
  CreditCard,
  PackageCheck,
  RotateCcw,
  Truck,
  XCircle,
} from "lucide-react";
import { formatDateTime, type DashboardOrder, type OrderStatusEvent } from "@/lib/dashboard-types";

const STATUS_META: Record<
  string,
  { label: string; description: string; icon: React.ComponentType<{ className?: string }> }
> = {
  pending: {
    label: "Order placed",
    description: "Waiting for the buyer to complete payment.",
    icon: Clock,
  },
  confirmed: {
    label: "Payment confirmed",
    description: "Payment received — the seller is preparing the item.",
    icon: CreditCard,
  },
  shipped: {
    label: "Shipped",
    description: "The seller handed the item to the delivery service.",
    icon: Truck,
  },
  delivered: {
    label: "Delivered",
    description: "The buyer received the item.",
    icon: PackageCheck,
  },
  cancelled: { label: "Cancelled", description: "This order was cancelled.", icon: XCircle },
  refunded: { label: "Refunded", description: "The payment was refunded.", icon: RotateCcw },
};

const ACTOR_LABEL: Record<string, string> = {
  buyer: "Buyer",
  seller: "Seller",
  admin: "Admin",
  stripe: "Stripe webhook",
  "": "System",
};

/** Falls back to a derived timeline for orders created before statusHistory existed. */
export function timelineOf(order: DashboardOrder): OrderStatusEvent[] {
  if (order.statusHistory && order.statusHistory.length > 0) return order.statusHistory;

  const events: OrderStatusEvent[] = [{ status: "pending", at: order.createdAt, by: "buyer" }];
  if (order.paymentStatus === "paid") {
    events.push({ status: "confirmed", at: order.updatedAt ?? order.createdAt, by: "stripe" });
  }
  if (!["pending", "confirmed"].includes(order.status)) {
    events.push({ status: order.status, at: order.updatedAt ?? order.createdAt, by: "system" });
  }
  return events;
}

/** Vertical status timeline used on order details + admin order dialogs. */
export default function OrderTimeline({ order }: { order: DashboardOrder }) {
  const events = timelineOf(order);
  const lastIndex = events.length - 1;

  return (
    <ol className="relative space-y-5">
      {events.map((event, index) => {
        const meta = STATUS_META[event.status] ?? {
          label: event.status,
          description: "",
          icon: CheckCircle2,
        };
        const Icon = meta.icon;
        const current = index === lastIndex;
        const negative = ["cancelled", "refunded"].includes(event.status);
        return (
          <li key={`${event.status}-${index}`} className="relative flex gap-3">
            {index < lastIndex && (
              <span
                aria-hidden
                className="absolute left-[15px] top-8 h-[calc(100%-0.25rem)] w-px bg-border"
              />
            )}
            <span
              className={`relative z-10 flex size-8 shrink-0 items-center justify-center rounded-full ${
                negative
                  ? "bg-destructive/10 text-destructive"
                  : current
                    ? "bg-primary text-primary-foreground"
                    : "bg-secondary text-primary"
              }`}
            >
              <Icon className="size-4" />
            </span>
            <div className="min-w-0 pt-0.5">
              <p className="text-sm font-semibold">{meta.label}</p>
              {meta.description && (
                <p className="text-xs text-muted-foreground">{meta.description}</p>
              )}
              <p className="mt-0.5 text-[11px] text-muted-foreground">
                {formatDateTime(event.at)}
                {event.by ? ` · ${ACTOR_LABEL[event.by] ?? event.by}` : ""}
              </p>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
