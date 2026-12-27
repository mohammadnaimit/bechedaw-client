import type { ReactNode } from "react";
import Header from "./header";

/**
 * Shared application chrome: sticky header, page container and footer.
 * Every page is rendered inside this shell.
 */
export default function Shell({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col">
      <Header />

      <main className="flex-1">{children}</main>

      <footer className="border-t border-border bg-muted/40">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 px-4 py-8 text-sm text-muted-foreground sm:flex-row">
          <p>Bechedaw.com — Community Buy &amp; Sell Marketplace</p>
          <p>Built for Assignment 10</p>
        </div>
      </footer>
    </div>
  );
}
