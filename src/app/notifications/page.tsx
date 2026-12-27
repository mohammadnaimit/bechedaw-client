import type { Metadata } from "next";
import RequireAuth from "@/components/auth/require-auth";
import NotificationsInbox from "@/components/notifications/notifications-inbox";

export const metadata: Metadata = { title: "Notifications" };

/** Signed-in users only (guests are sent to /login?next=/notifications). */
export default function NotificationsPage() {
  return (
    <RequireAuth>
      <NotificationsInbox />
    </RequireAuth>
  );
}
