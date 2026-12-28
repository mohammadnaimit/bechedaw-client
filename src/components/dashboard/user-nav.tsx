"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Heart, LayoutDashboard, MessagesSquare, ShoppingBag, Star, Store, UserRound } from "lucide-react";
import { cn } from "@/lib/utils";
import { useAuth } from "@/providers/auth-provider";

const TABS = [
  { href: "/dashboard/user", label: "Overview", icon: LayoutDashboard, exact: true },
  { href: "/dashboard/user/orders", label: "My Orders", icon: ShoppingBag },
  { href: "/dashboard/messages", label: "Messages", icon: MessagesSquare },
  { href: "/dashboard/user/wishlist", label: "Wishlist", icon: Heart },
  { href: "/dashboard/user/reviews", label: "My Reviews", icon: Star },
  { href: "/dashboard/user/profile", label: "Profile", icon: UserRound },
  { href: "/dashboard/user/become-seller", label: "Become a Seller", icon: Store, buyerOnly: true },
];

/** Tab navigation shared by every buyer account page. */
export default function UserNav() {
  const pathname = usePathname();
  const { user } = useAuth();
  const tabs = TABS.filter((tab) => !tab.buyerOnly || user?.role === "user");

  return (
    <nav className="no-print no-scrollbar flex gap-1.5 overflow-x-auto border-b pb-3">
      {tabs.map(({ href, label, icon: Icon, exact }) => {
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
