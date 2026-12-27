import { Badge } from "@/components/ui/badge";

const ORDER_STYLES: Record<string, string> = {
  pending: "border-amber-500/40 bg-amber-500/10 text-amber-700 dark:text-amber-400",
  confirmed: "border-sky-500/40 bg-sky-500/10 text-sky-700 dark:text-sky-400",
  shipped: "border-violet-500/40 bg-violet-500/10 text-violet-700 dark:text-violet-400",
  delivered: "border-green-500/40 bg-green-500/10 text-green-700 dark:text-green-400",
  cancelled: "border-muted-foreground/30 bg-muted text-muted-foreground",
  refunded: "border-orange-500/40 bg-orange-500/10 text-orange-700 dark:text-orange-400",
  sold: "border-green-500/40 bg-green-500/10 text-green-700 dark:text-green-400",
  approved: "border-green-500/40 bg-green-500/10 text-green-700 dark:text-green-400",
  rejected: "border-destructive/40 bg-destructive/10 text-destructive",
  active: "border-green-500/40 bg-green-500/10 text-green-700 dark:text-green-400",
};

const PAYMENT_STYLES: Record<string, string> = {
  unpaid: "border-amber-500/40 bg-amber-500/10 text-amber-700 dark:text-amber-400",
  paid: "border-green-500/40 bg-green-500/10 text-green-700 dark:text-green-400",
  failed: "border-destructive/40 bg-destructive/10 text-destructive",
  refunded: "border-orange-500/40 bg-orange-500/10 text-orange-700 dark:text-orange-400",
};

export function OrderStatusBadge({ status }: { status: string }) {
  return (
    <Badge variant="outline" className={ORDER_STYLES[status] ?? ""}>
      {status}
    </Badge>
  );
}

export function PaymentStatusBadge({ status }: { status: string }) {
  return (
    <Badge variant="outline" className={PAYMENT_STYLES[status] ?? ""}>
      {status}
    </Badge>
  );
}
