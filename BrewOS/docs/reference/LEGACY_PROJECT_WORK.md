# RestaurantOS — Complete Project Work Summary

> **Multi-tenant SaaS platform for QR-based restaurant ordering.** Guests scan a per-table QR code, browse a
> branded digital menu, and place independent orders — while the kitchen, waiters, managers, and a platform
> super admin run everything from real-time dashboards.

- **Repo:** Cafe Management System (RestaurantOS v1.0.0)
- **Status:** Fully functional, verified (80-check E2E suite + 41-check security suite passing)
- **Scale:** 130 files, ~14,400 lines of code across app, API, data layer, scripts, and assets

---

## 1. Tech Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 14 (App Router) |
| Language | TypeScript 5.6 |
| Styling | Tailwind CSS 3.4 (custom premium-dining theme) |
| Database | `node:sqlite` (runtime) · Prisma schema 5.22 (canonical/production) |
| Validation | zod |
| Auth | jose (JWT) + bcryptjs |
| QR codes | qrcode (PNG/PDF generation) |
| Icons | lucide-react |
| Real-time | Server-Sent Events (SSE) with polling fallback |

Zero animation dependencies — all motion is CSS-first.

---

## 2. Git History

| Commit | Description |
|---|---|
| `4ea589a` | Initial commit (README) |
| `64673fc` | feat: initialize Cafe Management System — full platform (130 files, +14,400 lines) |
| `e23c342` | Merge remote repository with local Cafe Management System |

---

## 3. Database Layer

### 3.1 Canonical Schema (`prisma/schema.prisma`, 466 lines, 19 models)

`PlatformSetting`, `Plan`, `Subscription`, `User`, `Restaurant`, `RestaurantTable`, `QrCode`,
`CustomerSession`, `MenuCategory`, `MenuItem`, `Order`, `OrderItem`, `Payment`, `Tip`,
`ServiceRequest`, `Review`, `PromoCode`, `AuditLog`, `InventoryItem`

### 3.2 Runtime Data Layer (`src/lib/db/`)

A hand-written, fully typed repository layer over Node's built-in `node:sqlite`, mirroring the
Prisma schema 1:1:

| File | Purpose |
|---|---|
| `core.ts` | Lazy connection — opens, migrates, and seeds on first query (so `next build` never touches the DB); transaction support (`tx()`) |
| `types.ts` | Full row-type definitions |
| `seed.ts` | Auto-seeds demo restaurant **Sage & Stone**: 6 staff users, 8 tables with QR codes, full menu, 160+ historical orders, payments, tips, reviews, promo `WELCOME10` |
| `repo/auth.ts` | User/session queries |
| `repo/restaurants.ts` | Restaurant, tables, subscriptions, settings |
| `repo/menu.ts` | Categories, items, variants, add-ons (276 lines) |
| `repo/orders.ts` | Orders, items, payments, tips, sessions, requests — the largest repo (433 lines), incl. atomic payment logic |
| `repo/inventory.ts` | Stock items, par levels, adjustments |
| `repo/analytics.ts` | Revenue series (7/30/90-day), best sellers, payment split — indexed on `orders(restaurant_id, placed_at)` and `payments(restaurant_id, created_at)` |

**Money handling (`src/lib/money.ts`):** all amounts are integer cents; tax/service charges in basis
points; revenue counts only `COMPLETED` payments.

---

## 4. Authentication & Access Control

- **Three access levels:** Super Admin (platform), Restaurant Owner/Staff (Owner, Manager, Waiter,
  Kitchen, Cashier), and Customers (guests — no signup).
- **JWT sessions** in an httpOnly `ros_session` cookie; guests identified by an `x-session-token`
  header issued at QR scan time.
- **Session revocation:** every user row carries a `session_version` counter embedded in each JWT
  (`sv`); password changes and manager resets bump it, instantly invalidating all previously issued
  tokens across all devices. Every token has a unique `jti`.
- **Self-registration** with a resumable 7-step onboarding wizard and platform approval flow
  (`AUTO_APPROVE_RESTAURANTS` toggle).
- **RBAC:** `PERMISSIONS` matrix in `src/lib/constants.ts`, enforced server-side by
  `requireRestaurant({ permission })` / `requirePermissionAny` in `src/lib/api.ts`; tenant isolation
  on every query.
- **Email verification** gate (`REQUIRE_EMAIL_VERIFICATION`) with verify/resend handlers.

### Auth API Routes

`/api/auth/login` · `/api/auth/logout` · `/api/auth/me` · `/api/auth/password` ·
`/api/auth/register` · `/api/auth/verify`

---

## 5. API Endpoints (21 route groups)

| Group | Routes | Functionality |
|---|---|---|
| `analytics` | `/`, `/export` | Revenue series, best sellers, payment split, CSV export |
| `auth` | 6 routes | Login, logout, me, password change, register, verify |
| `customers` | `/` | Guest/customer listing |
| `dashboard` | `/` | Staff dashboard aggregates |
| `events` | `/` | SSE stream with heartbeat re-authorization and connection caps |
| `inventory` | `/`, `/[id]` | Stock CRUD, ± adjustments, low-stock filtering |
| `menu` | `/`, `/[id]`, `/public` | Menu management + public guest menu |
| `onboarding` | `/` | Resumable 7-step wizard state machine |
| `orders` | `/`, `/[id]`, `/[id]/items/[itemId]` | Idempotent order placement, status progression, item-level statuses |
| `payments` | `/`, `/[id]/refund` | Cash/card/simulated-online charges, full/partial refunds |
| `platform` | `/overview`, `/plans`, `/restaurants/[id]` | Super-admin overview, plan management, restaurant approval |
| `promos` | `/`, `/validate` | Promo CRUD + server-side validation |
| `qr` | `/[token]` | QR scan → independent guest session creation |
| `requests` | `/`, `/[id]` | Service requests (call waiter / water / bill) |
| `restaurant` | `/` | Restaurant profile/settings |
| `reviews` | `/`, `/[id]` | Guest ratings, owner replies, publish/hide moderation |
| `staff` | `/`, `/[id]` | Staff CRUD, manager password resets |
| `subscription` | `/` | Plan limits enforced server-side (tables/menu/staff) |
| `tables` | `/`, `/[id]` | Table CRUD, QR PNG/PDF downloads, status vs manage permission split |
| `upload` | `/` | Logo/cover uploads with magic-byte validation |

---

## 6. Pages / UI (18 pages)

### Guest (no login)

- `/r/[token]` — QR landing (810 lines): branded menu, cart, checkout with promo codes + notes,
  live tax/service-charge math, own-session & shared-table bill summaries, tips, reviews,
  service requests
- `/login`, `/register`, `/verify` — auth pages

### Restaurant Staff (`/admin/*`)

- Dashboard (`/admin`) — live KPIs
- Orders — real-time order board
- Menu — categories, variants, add-ons, dietary tags, featured items, availability toggles
- Tables — per-table QR codes (PNG/PDF), status management
- Payments — cash/card/online, tips, refunds, receipts
- Analytics — revenue integrity (only completed payments), 7/30/90-day series, best sellers,
  payment split, CSV export
- Inventory — par levels, low-stock alerts, quick ± adjustments, stock value at cost
  (owner/manager only)
- Staff — CRUD + password resets
- Reviews — moderation with owner replies
- Promos — promo code management
- Requests — service request queue
- Customers — guest overview
- Subscription — Starter/Professional/Enterprise plans with server-enforced limits
- Settings — restaurant profile, logo/cover uploads

### Specialized Roles

- `/kitchen` — Kitchen Display System: 3-column ticket board, item-level statuses, ticket aging
- `/waiter` — service requests, ready-to-serve plates, outstanding bills, in-app order taking on
  behalf of a table, one-tap table status changes (reservations / out of service)

### Platform Super Admin

- `/platform` — platform overview, restaurant approval
- `/platform/plans` — plan management

### Onboarding

- `/onboarding` — resumable 7-step wizard (499 lines)

### Shared Components (`src/components/`)

- `shell.tsx` — app shell with route transitions (pathname-keyed)
- `ui.tsx` — modal/toast primitives with exit animations
- `motion.tsx` — `<Reveal>` scroll-triggered reveals (IntersectionObserver)
- `charts.tsx` — analytics visualizations

---

## 7. Core Feature Highlights

1. **Per-table QR codes with independent sessions** — every scan opens an independent customer
   session, so multiple guests at one table order and pay separately.
2. **Idempotent orders** — client-generated `idempotencyKey` (unique per restaurant) prevents
   double-submission.
3. **Payment atomicity** — card charges run inside a single transaction with the paid-so-far balance
   re-read inside, so concurrent payments on a shared bill cannot double-spend.
4. **Simulated payment gateway** — Luhn validation; declines test card `4000 0000 0000 0002`,
   approves other Luhn-valid cards. Card data reduced to last4 + brand (never stored raw).
   Stripe-ready (`STRIPE_SECRET_KEY` / `STRIPE_WEBHOOK_SECRET`).
5. **Real-time** — in-process pub/sub bus (`src/lib/bus.ts`) feeds `/api/events` SSE; client
   contract (`useLiveData`) stays identical when swapping to Redis pub/sub.
6. **Analytics revenue integrity** — revenue == SUM(completed payments), verified by E2E.
7. **Subscriptions** — Starter/Professional/Enterprise with table/menu/staff limits enforced
   server-side.

---

## 8. Security Model (implemented & verified)

- **Session revocation** via `session_version` (see §4) — instant, server-side, all devices.
- **CSRF** — all non-GET API requests with an `Origin` header must match the request host, on top
  of `SameSite=Lax` cookies.
- **Security headers** — CSP, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`,
  `Referrer-Policy`, `Permissions-Policy`, HSTS (in `next.config.mjs`); `X-Powered-By` disabled.
- **Upload hardening** — files validated by magic bytes (JPEG/PNG/WebP), not client MIME type;
  disguised HTML/JS rejected with 415.
- **Guest session lifecycle** — sessions older than 7 days with no orders lazily marked `EXPIRED`
  (throttled to once/hour); rows never deleted (orders cascade).
- **SSE hardening** — re-authorized on every 25s heartbeat; capped per restaurant
  (`SSE_MAX_PER_RESTAURANT`) and globally (`SSE_MAX_GLOBAL`).
- **Rate limiting** — per-IP buckets with a global cap that can't be bypassed via
  `X-Forwarded-For` spoofing; login responses timing-equalized against a fixed hash to prevent
  user enumeration.
- **Secret rotation** — `AUTH_SECRET` must be 32+ random chars; generator at
  `scripts/rotate-secret.cjs`.

---

## 9. Design & Motion System

- **Theme** — warm premium-dining palette (cream/ivory backgrounds, espresso text, terracotta +
  amber accents, herb-green success) with Playfair Display + Inter; tokens in `tailwind.config.ts`
  and `globals.css`.
- **CSS-first animations** (zero animation deps): keyframes + transitions; scroll reveals via
  `<Reveal>`; route transitions via pathname-keyed wrapper; modal/toast exits in `ui.tsx`.
- **Performance & a11y** — only `transform`/`opacity` animated (GPU-composited); global
  `prefers-reduced-motion: reduce` disables all motion; reveals fall back to visible with
  `@media (scripting: none)` and without IntersectionObserver.
- **Food art** — 19 hand-generated SVG illustrations (`public/food/`), regenerable via
  `scripts/gen-food.mjs`.

---

## 10. Verification & Test Suites

| Script | Checks | Coverage |
|---|---|---|
| `scripts/e2e.cjs` | 80 | Full end-to-end suite (detail below) |
| `scripts/security-checks.cjs` | 41 | Headers, CSRF, session revocation, rate limits, tenant isolation, upload magic-byte rejection, and more |
| `scripts/run-verification.sh` | — | Full fresh-DB run: `rm -f prisma/dev.db* && bash scripts/run-verification.sh` |
| `scripts/db-stats.cjs` | — | Inspect seeded row counts |
| `scripts/start-server.sh` / `wait-for-server.cjs` / `check-home.sh` | — | Server bootstrap helpers |

**E2E suite coverage:** login for every role · RBAC denials · full guest QR flow (independent
sessions, table status flips, stale-session expiry) · order placement with exact financial math +
idempotency · kitchen/waiter status progression · waiter-entered staff orders · `tables.status`
vs `tables.manage` enforcement · inventory CRUD + low-stock filtering + role denials · card
approve/decline paths · own-session & shared-table bill summaries (exact paid/due math) · tips ·
reviews · service requests · analytics revenue integrity · CSV export · platform overview · SSE
streaming · QR PNG/PDF downloads · all 18 pages

---

## 11. Configuration

- **`.env.example`** — 39 documented variables: `DATABASE_URL`, `AUTH_SECRET`,
  `NEXT_PUBLIC_APP_URL`, `AUTO_APPROVE_RESTAURANTS`, `STRIPE_SECRET_KEY`/`STRIPE_WEBHOOK_SECRET`,
  `UPLOAD_DIR`/`MAX_UPLOAD_MB`, `SEED_ADMIN_PASSWORD`…`SEED_WAITER_PASSWORD`,
  `SSE_MAX_PER_RESTAURANT`/`SSE_MAX_GLOBAL`.
- **Demo credentials** (auto-seeded): Super Admin `admin@restaurantos.app`, Owner/Manager/Waiter/
  Kitchen/Cashier `@sageandstone.com`, pending owner `owner@amberroom.co` (passwords in README
  §Demo credentials).

---

## 12. Production-Readiness Notes (documented in README)

1. **Database** — switch Prisma provider to PostgreSQL, run `prisma migrate deploy`; `node:sqlite`
   is single-connection (demo-scale only).
2. **Payments** — replace `simulateGateway()` with Stripe PaymentIntent + webhook verification;
   card fields already isolated.
3. **Email** — wire verification handlers to a real provider.
4. **Real-time & rate limits** — swap in-memory bus/buckets for Redis (Upstash) for multi-instance.
5. **Edge** — CDN/TLS in front; HTTP/2 for SSE.
6. **Retention** — schedule `audit_logs` pruning (e.g. 90-day rollup) on Postgres.
7. **CSP** — currently allows `unsafe-inline`; swap for nonces when hardening further.

---

## 13. File Structure Overview

```
├── prisma/                  # schema.prisma (canonical) + dev.db (SQLite runtime)
├── public/food/             # 19 generated SVG food illustrations
├── scripts/                 # e2e.cjs, security-checks.cjs, gen-food.mjs, db-stats.cjs,
│                            # rotate-secret.cjs, run-verification.sh, start-server.sh, ...
├── src/
│   ├── app/
│   │   ├── admin/           # 14 staff dashboard pages
│   │   ├── api/             # 21 API route groups (see §5)
│   │   ├── kitchen/         # Kitchen Display System
│   │   ├── waiter/          # Waiter companion app
│   │   ├── platform/        # Super-admin overview + plans
│   │   ├── r/[token]/       # Guest QR experience (menu → cart → checkout → bills)
│   │   ├── onboarding/      # 7-step resumable wizard
│   │   ├── login|register|verify/
│   │   └── page.tsx         # Landing page
│   ├── components/          # shell, ui, motion, charts
│   ├── lib/
│   │   ├── api.ts           # handler wrapper: auth, RBAC, CSRF, rate limits
│   │   ├── auth.ts          # JWT issue/verify, session versioning
│   │   ├── bus.ts           # in-process pub/sub for SSE
│   │   ├── client.ts        # useLiveData (SSE + polling fallback)
│   │   ├── constants.ts     # PERMISSIONS matrix, plans, limits
│   │   ├── money.ts         # integer-cents math
│   │   ├── qr.ts            # QR generation
│   │   ├── validation.ts    # zod schemas
│   │   └── db/              # node:sqlite runtime: core, types, seed, 6 repos
│   └── types/
├── next.config.mjs          # security headers, config
└── tailwind.config.ts       # theme tokens + animation keyframes
```