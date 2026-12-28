# Bechedaw.com — Community Buy & Sell Marketplace (Client)

Frontend for **Bechedaw.com**, a community buy-and-sell marketplace where verified sellers list pre-owned and new goods, buyers pay through Stripe Checkout, and the **Bechedaw Assistant** (Google Gemini) helps shoppers find real listings.

| | |
|---|---|
| **🌐 Live app** | `https://bechedaw-client-eta-ten.vercel.app` |
| **🌐 Live API** | `https://bechedaw-server-cmlm.onrender.com` |
| **Client repository (this repo)** | `https://github.com/mohammadnaimit/bechedaw-client` |
| **API repository (Express + MongoDB)** | `https://github.com/mohammadnaimit/bechedaw-server` |
| **Stack** | Next.js 16 (App Router) · TypeScript · Tailwind CSS v4 · ShadCN UI · BetterAuth client · axios · Recharts |

> Full-stack documentation (API routes, collections, Stripe flow, Render setup) lives in the [server README](https://github.com/mohammadnaimit/bechedaw-server#readme).

---

## Test credentials

Seeded by the API on first start (see the server README for details). The server also ships a full **demo dataset** — listings/orders/payments/reviews in every status, plus extra demo sellers and buyers — which can be rebuilt at any time with `npm run seed:demo` in the server repository.

| Role | Email | Password | What you can try |
|---|---|---|---|
| **Admin** | `admin@bechedaw.com` | `Admin@1234` | Sellers (accounts + buyer applications), Users, Moderation queue, Categories, Orders (search, dates, details), Transactions, Reviews, analytics charts |
| **Seller** | `seller@bechedaw.com` | `Seller@1234` | My Listings (dedicated create/edit pages), Sales Orders (ship/deliver), My Purchases, Business Profile, revenue chart |
| **Buyer** | `buyer@bechedaw.com` | `Buyer@1234` | Browse, search, wishlist, Buy Now → Stripe Checkout, My Orders + order details, printable receipt, reviews, profile, become a seller |

Stripe **test card**: `4242 4242 4242 4242`, any future expiry date, any CVC and postal code.

---

## What’s inside

### Design
- Custom **teal + saffron on warm ivory** palette (light and dark), Plus Jakarta Sans for UI text and Instrument Serif italics for accent headings, rounded "paper" cards, soft glows and dotted textures.
- Framer Motion entrance/scroll animations (`components/motion/reveal.tsx`, animated hero and floating chips), smooth hover lifts and consistent ShadCN primitives throughout.
- Print styles hide the header, footer, AI widget and buttons so receipts print cleanly.

### Public marketplace
- **Home** (`/`) — animated hero with a live featured-listing card and **Start Selling** / **Explore Listings** CTAs, featured listings (`GET /api/listings/featured`), category strip, **How Bechedaw.com Works** (4 steps with icons), **Why Choose Bechedaw.com?** (5 benefits bento grid), dynamic **testimonials** from `GET /api/reviews/featured`, closing CTA band and newsletter box.
- **Listing cards** — image, condition badge, title, short description, price, location, seller, **View Details** button and a **wishlist heart** (guests are sent to login and returned to the listing).
- **Browse listings** (`/listings`) — URL-driven search, category, condition, location, price range filters, four sort modes (`newest`, `price_asc`, `price_desc`, `popular`), pagination (12 per page) — all server-side (Challenge 2).
- **Categories** (`/categories`) — live category cards with listing counts.
- **Listing detail** (`/listings/[id]`) — image gallery, purchase card (badges, price, views, location, listed date), **Buy Now dialog** (shipping address prefilled from profile → order → Stripe Checkout redirect), **Save for later** wishlist toggle, **Chat with seller** (opens the real-time thread), seller trust card (average rating, star breakdown, recent reviews), description and item details.
- **Bechedaw Assistant** — floating chat widget on every page (Challenge 1). Guests and signed-in users can describe what they want ("a laptop under 70,000 taka"), ask about conditions/pricing, or get FAQ answers. Replies show verified listing cards from the live database; loading, error and retry states are built in.

### Accounts & auth (Challenge 3)
- Email + password register/login (`/login`, `/register`) via BetterAuth. Registration lets you pick **I want to buy** or **I want to sell** (also preselected by `/register?role=seller`), and accepts an optional profile image URL with live preview.
- The client exchanges the BetterAuth session cookie for an HS256 API JWT (`GET /api/auth/token`) and sends it as `Authorization: Bearer` on every API request.
- `RequireAuth` guards private pages and supports role allow-lists; login honors a safe `?next=` path so guests return to the listing they were viewing after signing in.
- Refreshing a private dashboard keeps you signed in (session restored from cookie → new JWT → profile).

### Dashboards
- **Buyer** (`/dashboard/user`, tabbed layout):
  - **Overview** — total spent, total orders, wishlist count, reviews written, recent orders and recent reviews.
  - **My Orders** (`/dashboard/user/orders`) — filter by status, pay, cancel, confirm delivery, review, open details or receipt.
  - **Order details** (`/dashboard/user/orders/[id]`) — item + seller + shipping info, payment record, status timeline, and contextual actions (Pay now, Cancel, Mark as Delivered, Leave a Review, Download receipt).
  - **Receipt** (`/dashboard/user/orders/[id]/receipt`) — payment receipt for paid orders with a **Download PDF** button (real `.pdf` via jsPDF) plus **Print** (optional/distinction item).
  - **Wishlist** (`/dashboard/user/wishlist`) — saved listings with one-click remove.
  - **My Reviews** (`/dashboard/user/reviews`) — every review you wrote, linked to its order.
  - **Messages** (`/dashboard/messages`) — shared inbox: conversation list with unread badges and the live chat thread.
  - **Profile** and **Become a Seller** (business info + NID/document upload; shows pending/approved/rejected state).
- **Seller** (`/dashboard/seller`, tabbed layout; pending or rejected sellers see an approval-status screen):
  - **Overview** — KPIs, Recharts revenue trend, recent orders.
  - **My Listings** (`/dashboard/seller/listings`) — status filters, view/edit links, delete confirmation; dedicated **Create** (`/listings/create`) and **Edit** (`/listings/[id]/edit`) pages with image previews.
  - **Sales Orders** (`/dashboard/seller/sales`) — mark shipped / delivered.
  - **Messages** (`/dashboard/messages`) — reply to buyer enquiries about your listings in real time.
  - **My Purchases** (`/dashboard/seller/purchases`) — orders this seller placed as a buyer.
  - **Business Profile** (`/dashboard/seller/profile`) — business name, description, phone, address and profile image.
- **Admin** (`/dashboard/admin`, 8-tab layout):
  - **Overview** — KPIs, action queue and Recharts charts (revenue area, listing-status donut, new listings per month, seller application outcomes) from the Challenge 4 aggregation endpoints.
  - **Moderation** — search, status filter and sort, view, approve, reject with reason, feature/unfeature, and permanently remove inappropriate listings (with confirmation; order history keeps its snapshot).
  - **Sellers** — *Seller accounts* (search, pending/approved/rejected/banned filters, approve, reject, ban/unban, details) and *Buyer applications* (NID applications). `/dashboard/admin/applications` still works.
  - **Users** — search, role filters, account details dialog, promote buyer to seller, approve/reject pending seller accounts, ban/unban.
  - **Categories**, **Orders** (search by order id/listing/buyer/seller, from/to date range, full order dialog with payments/review/timeline), **Transactions** (payment records with paid/pending/failed/refunded summaries) and **Reviews** (rating overview, filter, remove).

### Wishlist, chat & receipt (distinction items)

| Optional requirement | Where |
|---|---|
| **Wishlist / Save for Later** | Heart on every listing card, "Save for later" on listing detail, buyer **Wishlist** page and overview counter (`GET/POST /api/users/me/wishlist…`) |
| **Real-time messaging** | **Chat with seller** on listing detail → `/dashboard/messages` inbox for both roles; live over Socket.IO with read receipts, unread badges in the navbar and `new_message` notifications |
| **Printable receipt (PDF)** | **Download receipt** on order details → `/dashboard/user/orders/[id]/receipt` → **Download PDF** (jsPDF, a real `.pdf` file) or **Print** via the browser |
| **Featured listings** | Admin can feature listings in Moderation; they appear in the home **Featured listings** section |
| **Notifications** | Bell dropdown + `/notifications` inbox for orders, payments, approvals, reviews, bans and new chat messages |
| **Email notifications** (optional) | Order placed / payment success / listing decision / seller application decision e-mails sent by the API when `EMAIL_ENABLED=true` + SMTP are configured |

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
│  │  ├─ globals.css              # teal + saffron theme, fonts, utilities, print styles
│  │  ├─ page.tsx                 # home (hero, featured, categories, how it works, why choose, testimonials, CTA)
│  │  ├─ listings/page.tsx        # browse + filters + pagination
│  │  ├─ listings/[id]/page.tsx   # listing detail (awaits Next 16 params promise)
│  │  ├─ categories/  about/  contact/  terms/
│  │  ├─ (auth)/login/  (auth)/register/
│  │  ├─ notifications/page.tsx   # signed-in inbox
│  │  └─ dashboard/
│  │     ├─ user/                 # layout + nav: overview, orders, orders/[id], orders/[id]/receipt, wishlist, reviews, profile, become-seller
│  │     ├─ seller/               # layout + nav: overview, listings (+ create, [id]/edit), sales, purchases, profile
│  │     └─ admin/                # layout + nav: overview, listings, sellers, applications, users, categories, orders, transactions, reviews
│  ├─ components/
│  │  ├─ ai/                      # assistant widget, message bubbles, open button
│  │  ├─ auth/                    # RequireAuth
│  │  ├─ dashboard/               # navs, order details/timeline/dialog, receipt, review dialog, profile form, listing form, pending seller, charts, details dialogs
│  │  ├─ home/                    # hero, featured listings, category strip, how-it-works, why-choose, testimonials, cta-band
│  │  ├─ marketplace/             # listing card, gallery, detail, seller card, buy-now dialog, wishlist button
│  │  ├─ motion/                  # Reveal (Framer Motion scroll animation)
│  │  ├─ notifications/           # bell dropdown, row, inbox
│  │  ├─ shell/                   # header, footer, shell layout
│  │  └─ ui/                      # ShadCN primitives
│  ├─ lib/                        # api (axios + JWT), auth-client, admin/seller/dashboard/marketplace/notification/assistant types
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
cp .env.example .env.local     # API_PROXY_TARGET=http://localhost:5000 (optional)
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
| `API_PROXY_TARGET` | no¹ | `http://localhost:5000` (local) · `https://bechedaw-server-cmlm.onrender.com` (production) | Backend the Next.js proxy (`proxy.ts`) forwards `/api`, `/uploads` and `/socket.io` to. Server-side only — the browser talks to its own origin, so there is no CORS and no backend URL in the client |

¹ Defaults to `http://localhost:5000` when unset, so local development needs no value.
| `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` | informational | `pk_test_...` | Publishable key; the hosted Stripe Checkout page is created server-side, so this is only for reference |
| `NEXT_PUBLIC_APP_NAME` | informational | `Bechedaw.com` | Display name |
| `NEXT_PUBLIC_APP_URL` | informational | `https://bechedaw-client-eta-ten.vercel.app` | Public client URL |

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
   | `API_PROXY_TARGET` | `https://bechedaw-server-cmlm.onrender.com` (no trailing slash) |
   | `NEXT_PUBLIC_APP_NAME` | `Bechedaw.com` |
   | `NEXT_PUBLIC_APP_URL` | `https://bechedaw-client-eta-ten.vercel.app` |
   | `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` | `pk_test_...` (same mode as the server’s Stripe key) |

4. Deploy and copy the production domain (`https://bechedaw-client-eta-ten.vercel.app`).
5. On **Render**, set the API’s `CLIENT_URL` to that exact origin (no trailing slash) and let it redeploy — this enables BetterAuth trusted origin and Stripe success/cancel redirects back to your Vercel URL. Because every API, upload and socket request is proxied by Next (`proxy.ts`), the deployed app is same-origin: no CORS and no cross-site session cookies to worry about.
6. Register the Stripe webhook endpoint `https://bechedaw-server-cmlm.onrender.com/api/payments/webhook` for `checkout.session.completed` and put its signing secret into `STRIPE_WEBHOOK_SECRET` on Render (full checklist in the server README).
7. Changing any `NEXT_PUBLIC_*` variable requires a **new deployment** on Vercel (values are embedded at build time).

### Post-deploy smoke test

- [ ] Log in with all three test accounts; hard-refresh a dashboard and stay logged in.
- [ ] Browse, search, filter, sort and paginate listings.
- [ ] Open a listing → Buy Now → pay with `4242 4242 4242 4242` → order becomes paid on My Orders.
- [ ] Open the Bechedaw Assistant and ask for a product under a budget — only real listings appear.
- [ ] Bell badge shows unread notifications; mark read / mark all read / delete work; `/notifications` loads.
- [ ] Heart a listing → it appears in **Wishlist**; open a paid order → **Download receipt** → Print / Save as PDF shows only the receipt sheet.
- [ ] Seller creates/edits a listing from the dedicated pages → admin approves it in **Sellers / Moderation**; admin charts, transactions and reviews load.
- [ ] No CORS errors in the browser console.

---

## Notes

- Next.js 16 treats dynamic route `params` as a Promise; `listings/[id]`, `dashboard/user/orders/[id]`, `dashboard/user/orders/[id]/receipt` and `dashboard/seller/listings/[id]/edit` await it and set `instant = false` because the route blocks on dynamic params.
- PDF receipts use the browser's native **Print → Save as PDF** with dedicated `@media print` styles (no extra PDF library needed in the bundle).
- All API fetching happens in the browser after hydration, so API cold starts (e.g. Render free instances) never break the production build or trigger 504s.
- Listing data is always loaded live from the API; the AI assistant’s listing cards come from verified database matches, not from model invention.
