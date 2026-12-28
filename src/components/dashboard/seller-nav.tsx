"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  MessagesSquare,
  Package,
  ShoppingBag,
  Store,
  Truck,
} from "lucide-react";
import { cn } from "@/lib/utils";

const TABS = [
  { href: "/dashboard/seller", label: "Overview", icon: LayoutDashboard, exact: true },
  { href: "/dashboard/seller/listings", label: "My Listings", icon: Package },
  { href: "/dashboard/seller/sales", label: "Sales Orders", icon: Truck },
  { href: "/dashboard/messages", label: "Messages", icon: MessagesSquare },
  { href: "/dashboard/seller/purchases", label: "My Purchases", icon: ShoppingBag },
  { href: "/dashboard/seller/profile", label: "Business Profile", icon: Store },
];

/** Tab navigation shared by every approved-seller page. */
export default function SellerNav() {
  const pathname = usePathname();

  return (
    <nav className="no-scrollbar flex gap-1.5 overflow-x-auto border-b pb-3">
      {TABS.map(({ href, label, icon: Icon, exact }) => {
        const active = exact ? pathname === href : pathname.startsWith(href);
        return (
          <Link
            key={href}
            href={href}
            className={cn(
              "inline-flex shrink-0 items-center gap-1.5 rounded-full px-3.5 py-1.5 text-sm font-medium transition-colors",
              active
                ? "bg-primary text-primary-foreground shadow-sm shadow-primary/25"
                : "text-muted-foreground hover:bg-muted hover:text-foreground",
            )}
          >
            <Icon className="size-4" />
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
