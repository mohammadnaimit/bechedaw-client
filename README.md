# Bechedaw.com — Community Buy & Sell Marketplace (Client)

Frontend for **Bechedaw.com**, a community buy-and-sell marketplace where verified sellers list pre-owned and new goods, buyers pay through Stripe Checkout, and the **Bechedaw Assistant** (Google Gemini) helps shoppers find real listings.

| | |
|---|---|
| **Client repository (this repo)** | `https://github.com/mohammadnaimit/bechedaw-client` |
| **API repository (Express + MongoDB)** | `https://github.com/mohammadnaimit/bechedaw-server` |
| **Stack** | Next.js 16 (App Router) · TypeScript · Tailwind CSS v4 · ShadCN UI · BetterAuth client · axios · Recharts |

> Full-stack documentation (API routes, collections, Stripe flow, Render setup) lives in the [server README](https://github.com/mohammadnaimit/bechedaw-server#readme).

---

## Test credentials

Seeded by the API on first start (see the server README for details).

| Role | Email | Password | What you can try |
|---|---|---|---|
| **Admin** | `admin@bechedaw.com` | `Admin@1234` | Moderation queue, seller applications, users (ban/unban), categories, all orders & payments, platform analytics |
| **Seller** | `seller@bechedaw.com` | `Seller@1234` | My Listings (create/edit/delete), Sales Orders (ship/deliver), sales & revenue analytics |
| **Buyer** | `buyer@bechedaw.com` | `Buyer@1234` | Browse, search, Buy Now → Stripe Checkout, My Orders (pay/cancel/confirm delivery/review), profile, become a seller |

Stripe **test card**: `4242 4242 4242 4242`, any future expiry date, any CVC and postal code.

---

## What’s inside

### Public marketplace
- **Home** — hero, featured listings (`GET /api/listings/featured`), live category strip, AI assistant button.
- **Browse listings** (`/listings`) — URL-driven search, category, condition, location, price range filters, four sort modes (`newest`, `price_asc`, `price_desc`, `popular`), pagination (12 per page) — all server-side (Challenge 2).
- **Categories** (`/categories`) — live category cards with listing counts.
- **Listing detail** (`/listings/[id]`) — image gallery, purchase card (badges, price, views, location, listed date), **Buy Now dialog** (shipping address prefilled from profile → order → Stripe Checkout redirect), seller trust card (average rating, star breakdown, recent reviews), description and item details.
- **Bechedaw Assistant** — floating chat widget on every page (Challenge 1). Guests and signed-in users can describe what they want ("a laptop under 70,000 taka"), ask about conditions/pricing, or get FAQ answers. Replies show verified listing cards from the live database; loading, error and retry states are built in.

### Accounts & auth (Challenge 3)
- Email + password register/login (`/login`, `/register`) via BetterAuth.
- The client exchanges the BetterAuth session cookie for an HS256 API JWT (`GET /api/auth/token`) and sends it as `Authorization: Bearer` on every API request.
- `RequireAuth` guards private pages and supports role allow-lists; login honors a safe `?next=` path so guests return to the listing they were viewing after signing in.
- Refreshing a private dashboard keeps you signed in (session restored from cookie → new JWT → profile).

### Dashboards
- **Buyer** (`/dashboard/user`): order stats, **My Orders** (pay, cancel pending, confirm delivery, leave one review per delivered order), **Profile settings**, **Become a Seller** (business info + NID/document upload).
- **Seller** (`/dashboard/seller`): KPI cards, revenue chart, recent orders, **My Listings** (CRUD dialog, statuses), **Sales Orders** (mark shipped / delivered).
- **Admin** (`/dashboard/admin`): platform overview with charts (Challenge 4 aggregation data), **Moderation queue** (approve / reject with reason / feature), **Seller applications**, **Users** (search, filter, ban/unban), **Categories**, **Orders & payments**.

### Notifications
- **Navbar bell** with an unread badge (polled every minute and on window focus; refreshed after every action).
- Dropdown with the latest 8 notifications, skeleton/empty/error states, mark-one read, mark-all read, delete, and deep links to the relevant dashboard page.
- **Inbox page** (`/notifications`): All / Unread filters, pagination, same actions.

---

## Project structure

```
client/
├─ src/
│  ├─ app/
│  │  ├─ page.tsx                 # home (hero, featured, categories)
│  │  ├─ listings/page.tsx        # browse + filters + pagination
│  │  ├─ listings/[id]/page.tsx   # listing detail (awaits Next 16 params promise)
│  │  ├─ categories/  about/  contact/  terms/
│  │  ├─ (auth)/login/  (auth)/register/
│  │  ├─ notifications/page.tsx   # signed-in inbox
│  │  └─ dashboard/
│  │     ├─ user/                 # overview, orders, profile, become-seller
│  │     ├─ seller/               # overview, listings, sales
│  │     └─ admin/                # overview, listings, applications, users, categories, orders
│  ├─ components/
│  │  ├─ ai/                      # assistant widget, message bubbles, open button
│  │  ├─ auth/                    # RequireAuth
│  │  ├─ home/                    # featured listings, category strip
│  │  ├─ marketplace/             # listing card, gallery, detail, seller card, buy-now dialog
│  │  ├─ notifications/           # bell dropdown, row, inbox
│  │  ├─ shell/                   # header, footer, shell layout
│  │  └─ ui/                      # ShadCN primitives
│  ├─ lib/                        # api (axios + JWT), auth-client, marketplace/dashboard/notification/assistant types
│  └─ providers/                  # AuthProvider (BetterAuth session + JWT sync)
├─ .env.example                   # documented client environment variables
└─ next.config.ts
```

---

## Quick start (local)

### Prerequisites
- Node.js 20.9+ (Next.js 16 requirement)
- The API running (see the [server README](https://github.com/mohammadnaimit/bechedaw-server#quick-start-local)) — usually at `http://localhost:5000`

### Run the client

```bash
npm install
cp .env.example .env.local     # NEXT_PUBLIC_API_URL=http://localhost:5000
npm run dev                    # http://localhost:3001 (Next picks 3001 if 3000 is busy)
```

Make sure the API’s `CLIENT_URL` matches the URL you open (e.g. `http://localhost:3001`); localhost ports 3000–3003 are accepted by default for CORS/auth, and `CLIENT_URL` controls where Stripe sends buyers back after checkout.

For local payments, forward Stripe webhooks to the API:

```bash
stripe listen --forward-to localhost:5000/api/payments/webhook
# put the printed whsec_... into the API's STRIPE_WEBHOOK_SECRET and restart it
```

---

## Environment variables

| Variable | Required | Example | Notes |
|---|---|---|---|
| `NEXT_PUBLIC_API_URL` | **yes** | `http://localhost:5000` (local) · `https://<service>.onrender.com` (production) | Base URL for every API + BetterAuth request. No trailing slash |
| `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` | informational | `pk_test_...` | Publishable key; the hosted Stripe Checkout page is created server-side, so this is only for reference |
| `NEXT_PUBLIC_APP_NAME` | informational | `Bechedaw.com` | Display name |
| `NEXT_PUBLIC_APP_URL` | informational | `https://<app>.vercel.app` | Public client URL |

Only `NEXT_PUBLIC_*` variables are exposed to the browser. Secrets (Stripe secret key, Gemini key, JWT secrets, MongoDB URI) live only on the server.

---

## Build & scripts

| Command | Description |
|---|---|
| `npm run dev` | Start the Next.js dev server |
| `npm run build` | Production build (all routes are client-rendered/static-friendly — no API calls at build time) |
| `npm start` | Serve the production build |
| `npm run lint` | ESLint |
| `npx tsc --noEmit` | Type-check |

---

## Deploy the client on Vercel

1. Push this repo to GitHub (`main` branch) and import it at [vercel.com/new](https://vercel.com/new).
2. Framework preset **Next.js** (auto-detected) · Root directory `.` · Build `npm run build` · Install `npm install`.
3. Add environment variables for **Production** (and Preview if used):

   | Key | Value |
   |---|---|
   | `NEXT_PUBLIC_API_URL` | `https://<service>.onrender.com` (no trailing slash) |
   | `NEXT_PUBLIC_APP_NAME` | `Bechedaw.com` |
   | `NEXT_PUBLIC_APP_URL` | `https://<app>.vercel.app` |
   | `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` | `pk_test_...` (same mode as the server’s Stripe key) |

4. Deploy and copy the production domain (e.g. `https://<app>.vercel.app`).
5. On **Render**, set the API’s `CLIENT_URL` to that exact origin (no trailing slash) and let it redeploy — this enables CORS, BetterAuth trusted origin, cross-site session cookies (`SameSite=None; Secure` in production) and Stripe success/cancel redirects back to your Vercel URL.
6. Register the Stripe webhook endpoint `https://<service>.onrender.com/api/payments/webhook` for `checkout.session.completed` and put its signing secret into `STRIPE_WEBHOOK_SECRET` on Render (full checklist in the server README).
7. Changing any `NEXT_PUBLIC_*` variable requires a **new deployment** on Vercel (values are embedded at build time).

### Post-deploy smoke test

- [ ] Log in with all three test accounts; hard-refresh a dashboard and stay logged in.
- [ ] Browse, search, filter, sort and paginate listings.
- [ ] Open a listing → Buy Now → pay with `4242 4242 4242 4242` → order becomes paid on My Orders.
- [ ] Open the Bechedaw Assistant and ask for a product under a budget — only real listings appear.
- [ ] Bell badge shows unread notifications; mark read / mark all read / delete work; `/notifications` loads.
- [ ] No CORS errors in the browser console.

---

## Notes

- Next.js 16 treats dynamic route `params` as a Promise; `app/listings/[id]/page.tsx` awaits it and sets `instant = false` because the route blocks on dynamic params.
- All API fetching happens in the browser after hydration, so API cold starts (e.g. Render free instances) never break the production build or trigger 504s.
- Listing data is always loaded live from the API; the AI assistant’s listing cards come from verified database matches, not from model invention.
