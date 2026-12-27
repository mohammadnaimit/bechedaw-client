/** Small helpers shared by admin screens. */

/** Tailwind classes for status-style pills (listings, sellers, applications). */
export function listingStatusBadgeClass(status: string): string {
  switch (status) {
    case "approved":
    case "active":
    case "delivered":
      return "border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400";
    case "pending":
    case "confirmed":
      return "border-amber-500/40 bg-amber-500/10 text-amber-700 dark:text-amber-400";
    case "rejected":
    case "cancelled":
        return "border-destructive/40 bg-destructive/10 text-destructive";
    case "sold":
    case "shipped":
      return "border-sky-500/40 bg-sky-500/10 text-sky-700 dark:text-sky-400";
    case "refunded":
      return "border-violet-500/40 bg-violet-500/10 text-violet-700 dark:text-violet-400";
    default:
      return "border-muted-foreground/30 bg-muted text-muted-foreground";
  }
}

/** Tailwind classes for payment-record status pills. */
export function paymentRecordBadgeClass(status: string): string {
  switch (status) {
    case "paid":
      return "border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400";
    case "pending":
      return "border-amber-500/40 bg-amber-500/10 text-amber-700 dark:text-amber-400";
    case "failed":
      return "border-destructive/40 bg-destructive/10 text-destructive";
    case "refunded":
      return "border-violet-500/40 bg-violet-500/10 text-violet-700 dark:text-violet-400";
    default:
      return "border-muted-foreground/30 bg-muted text-muted-foreground";
  }
}
