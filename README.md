# DhakaFresh — Online Grocery Storefront

A mobile-first online grocery delivery storefront built for Dhaka shoppers on slow mobile networks. Designed for fast product discovery, strict Dhaka delivery-slot and BDT pricing rules, and sub-60-second checkout.

## Tech Stack

- **Framework:** Next.js `16.5.3` (App Router, Turbopack, Route Handlers)
- **Language:** TypeScript + React `19.3.1`
- **Styling:** Tailwind CSS `4.3.3` (dark-first palette with CSS custom properties + `Plus Jakarta Sans`, `Inter`, and `Noto Sans Bengali` for crisp `৳` rendering)
- **Data Fetching & Caching:** TanStack Query (`@tanstack/react-query`) + Axios (`8000ms` timeout)
- **Cart State:** Zustand (`persist`)
- **Icons:** React Icons (`react-icons`)
- **External API:** [DummyJSON](https://dummyjson.com) (`groceries` products & `/auth/login` + `/auth/me`)
- **Custom Backend API:** Next.js Route Handlers (`/api/slots`, `/api/coupons/validate`, `/api/orders`) backed by an in-memory store + local `data/db.json` snapshot

## Setup Steps

1. **Install dependencies:**

   ```bash
   npm install
   ```

2. **Run the development server:**

   ```bash
   npm run dev
   ```

   Open [http://localhost:3000](http://localhost:3000) (mobile viewport `390x844` recommended for testing).

3. **Demo Login & Test Coupons:**
   - **DummyJSON Demo User:** `emilys` / `emilyspass` (1-tap fill available on the login screen)
   - **Test Coupons:**
     - `WELCOME10` — 10% off (min subtotal `৳500`)
     - `FLAT100` — `৳100` off (min subtotal `৳800`)
     - `FREESHIP` — waives the `৳50` delivery fee (min subtotal `৳500`)
     - `EID2025` — inactive/expired promo (for testing invalid/expired handling)

## Screenshots

> Mobile & desktop screenshots (`Products`, `Checkout`, `My Orders`) will be captured and embedded here once the UI pages are completed in Step 12.

## Decisions

### Assumptions

1. **Dhaka-only operations:** All delivery windows and cutoffs use `Asia/Dhaka` (`UTC+6`) time rather than the user's browser timezone.
2. **Flat intra-city delivery fee:** Standard delivery across Dhaka zones (`Dhanmondi`, `Gulshan`, `Banani`, `Mirpur`, `Uttara`, `Mohammadpur`, `Bashundhara R/A`, `Motijheel`) is **`৳50`**.
3. **Cart persistence without forced login:** Shoppers can browse and build their cart anonymously before logging in at checkout; DummyJSON authentication is verified only when placing or viewing orders.
4. **Local JSON persistence:** Because this project uses no external database, orders, slot bookings, and idempotency keys live in a `globalThis` in-memory store mirrored to `data/db.json` locally (with graceful fallback to memory-only on read-only serverless runtimes).

### Key Decisions & Why

All core constants live in [lib/rules.ts](lib/rules.ts), and all pricing math runs through a single shared function `computeTotals()` in [lib/pricing.ts](lib/pricing.ts) on both client and server so UI and API never disagree.

| Area | Decision | Why |
| --- | --- | --- |
| **BDT Conversion** | `USD_TO_BDT = 120`, `Math.round(usd * 120)` (ignoring DummyJSON `discountPercentage`). | Gives clean integer `৳` prices aligned with Dhaka grocery pricing without weird decimals or fluctuating promo math. |
| **Order of Operations** | `Subtotal → Coupon discount → Min order check (৳500) → Delivery fee (৳50 / ৳0) → Total`. | Consistent, transparent arithmetic shared across cart, coupon validator, and order creation. |
| **Free Delivery Threshold** | Free only when `discountedSubtotal > 1500` (or `FREESHIP` coupon). Exactly `৳1500` pays `৳50`. | Matches *"delivery is free above ৳1500"* literally; the UI displays `"Add ৳X more for free delivery"` to lift basket size. |
| **Coupon Drops Cart Below `৳500`** | Reject the coupon at validation with the exact shortfall reason. If a user later removes cart items and falls below `৳500` or the coupon's minimum, auto-remove the coupon and notify the user. | Protects the `৳500` minimum order rule while avoiding dead-end errors at checkout. |
| **Earliest Slot & 10 PM Cutoff** | 2-hour windows from `10:00` to `22:00` (`Asia/Dhaka`). Earliest selectable slot starts `>= now + 2 hours`; last window is `8:00 PM – 10:00 PM`. | Ensures every promised order meets both the 2-hour prep lead time and the strict 10 PM no-delivery cutoff. |
| **After Last Slot Today** | Show 2 days (`Today` + `Tomorrow`). If no slots remain today, hide/disable today and show tomorrow's slots automatically. | Prevents users from getting stuck with an empty slot list late in the evening. |
| **Slot Capacity & Full Slots** | Max `5` orders per slot. Full slots stay visible as disabled (`"Full"`), and the earliest available slot is auto-selected. Server re-checks capacity on submit and returns `409 Conflict` if it filled mid-checkout. | Keeps checkout fast while preventing overbooking race conditions. |
| **Stock Enforcement** | Quantities are capped at DummyJSON `stock`; `stock === 0` disables the Add button. | Avoids promising out-of-stock items at checkout. |
| **Server-Side Price Trust** | `POST /api/orders` verifies the DummyJSON Bearer token via `/auth/me` and re-fetches authoritative product prices from DummyJSON by ID instead of trusting client-submitted totals. | Prevents client-side price/total tampering. |
| **Duplicate Submit Protection** | Checkout generates a per-attempt `Idempotency-Key` header; `POST /api/orders` returns the existing `OrderRecord` if the same key is retried. | Critical on flaky 3G connections where users tap Retry after a timeout. |

### Slow-Network Mobile UX Approach

- **Minimal network payloads:** DummyJSON product requests use `?select=` field projection so only required product fields are downloaded.
- **TanStack Query caching:** Multi-minute `staleTime` keeps back/forward navigation between `/` and `/checkout` instant without re-fetching.
- **Zero layout shift:** Fixed-dimension image containers with `loading="lazy"` and height-matched skeleton cards prevent content jumping on slow connections.
- **Fast <60s Checkout:** Single-screen checkout with Zustand-persisted cart, remembered Dhaka address/phone, auto-selected earliest valid slot, 1-tap Demo Login, and `8000ms` Axios timeout with explicit Retry and offline detection (`navigator.onLine`).

### What I Would Improve With More Time

1. **Real Database & Atomic Transactions:** Replace `data/db.json` with PostgreSQL/Prisma using row-level locks (`SELECT ... FOR UPDATE`) or Redis atomic counters for slot capacity reservations.
2. **Real Auth & HttpOnly Cookies:** Replace client-stored DummyJSON tokens with HttpOnly session cookies, refresh token rotation, and phone OTP login (standard in Dhaka e-commerce).
3. **Real Payment Gateway Integration:** Add SSLCommerz / bKash tokenized checkout callbacks with webhook signature verification instead of simulated payment selection.
4. **Service Worker / PWA Offline Queue:** Cache product thumbnails and shell assets via Workbox so repeat customers on 2G/offline connections can browse reliably.
5. **Automated Test Suite:** Add Vitest unit tests for `lib/pricing.ts` and `lib/slots.ts` plus Playwright mobile-viewport E2E tests covering slow-3G throttling.
