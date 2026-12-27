export const metadata = { title: "Terms of Service" };

export default function TermsPage() {
  return (
    <main className="mx-auto max-w-3xl px-4 py-14">
      <h1 className="text-3xl font-bold tracking-tight">Terms of Service</h1>
      <p className="mt-2 text-sm text-muted-foreground">Last updated: December 2026</p>

      <div className="mt-8 space-y-8 text-sm leading-relaxed text-muted-foreground">
        <section>
          <h2 className="mb-2 text-base font-semibold text-foreground">1. Acceptance of terms</h2>
          <p>
            By creating an account on Bechedaw.com you agree to these terms. If you do not agree,
            please do not use the platform.
          </p>
        </section>

        <section>
          <h2 className="mb-2 text-base font-semibold text-foreground">2. Accounts and roles</h2>
          <p>
            Three roles exist: Admin, User (buyer) and Seller. Seller accounts require admin
            approval before listings can be created. You are responsible for keeping your
            password confidential and for all activity under your account.
          </p>
        </section>

        <section>
          <h2 className="mb-2 text-base font-semibold text-foreground">3. Listings and moderation</h2>
          <p>
            Every listing is reviewed by an admin before it becomes public. Listings that are
            misleading, prohibited or inappropriate will be rejected or removed, and the seller
            may be suspended.
          </p>
        </section>

        <section>
          <h2 className="mb-2 text-base font-semibold text-foreground">4. Payments and orders</h2>
          <p>
            Payments are processed securely through Stripe. Bechedaw never stores your card
            details. Orders move through pending, confirmed, shipped and delivered statuses, and
            payments are verified server-side before an order is marked as paid.
          </p>
        </section>

        <section>
          <h2 className="mb-2 text-base font-semibold text-foreground">5. Reviews</h2>
          <p>
            Only buyers who received a delivered order may leave one review for that order.
            Reviews must be honest and free of abusive language.
          </p>
        </section>

        <section>
          <h2 className="mb-2 text-base font-semibold text-foreground">6. Prohibited conduct</h2>
          <p>
            Fraudulent listings, duplicate payments, manipulation of prices or statuses, and
            harassment of other members are prohibited and may result in an immediate ban.
          </p>
        </section>

        <section>
          <h2 className="mb-2 text-base font-semibold text-foreground">7. Contact</h2>
          <p>
            Questions about these terms can be sent to support@bechedaw.com or through the
            Contact page.
          </p>
        </section>
      </div>
    </main>
  );
}
