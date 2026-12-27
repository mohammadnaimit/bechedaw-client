import type { ReactNode } from "react";
import Footer from "./footer";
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

      <Footer />
    </div>
  );
}
