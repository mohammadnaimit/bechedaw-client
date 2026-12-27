import Link from "next/link";
import { ShieldAlert } from "lucide-react";
import { Button } from "@/components/ui/button";

export const metadata = { title: "Unauthorized Access" };

export default function UnauthorizedPage() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center px-4 py-24 text-center">
      <div className="flex size-16 items-center justify-center rounded-full bg-destructive/10">
        <ShieldAlert className="size-8 text-destructive" />
      </div>

      <p className="mt-6 text-5xl font-bold tracking-tight text-destructive">403</p>
      <h1 className="mt-2 text-2xl font-semibold">Unauthorized access</h1>
      <p className="mt-3 max-w-md text-muted-foreground">
        Your account does not have permission to open this page. If you believe this is a
        mistake, sign in with an account that has the required role.
      </p>

      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Button asChild>
          <Link href="/">Back to Home</Link>
        </Button>
        <Button variant="outline" asChild>
          <Link href="/login">Sign in with another account</Link>
        </Button>
      </div>
    </main>
  );
}
