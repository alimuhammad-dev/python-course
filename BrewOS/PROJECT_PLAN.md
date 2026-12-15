# BrewOS — master project plan
Version 0.1 · 2026-12-11 · Planning baseline

## 1. Product vision and decisions
Coffee-first SaaS for specialty cafés, barista shops and coffee chains, expandable to restaurants. Working name BrewOS; brand/domain/trademark not cleared. Approved creative direction: The Art of Coffee, Italian Barista palette, cinematic scroll-controlled 3D, particle morphing, exploded views, liquid/material transitions, motion graphics and kinetic typography. Multi-tenant architecture and stack are proposed baseline; confirm operational details before their phases. Build from scratch in incremental slices, retaining the legacy report as requirements inspiration. No v2 code is assumed present.

Value: connect customer ordering, barista preparation, inventory, payments, staff and intelligent business decisions. Public site sells the platform, not coffee itself. Each tenant can brand its own guest menu independently of the SaaS marketing theme.

## 2. Users and permissions
Platform admin: tenant approvals/suspension, plans, platform metrics, feature flags; audited support access only. Owner: all authorized branches, settings, finance, staff, AI approvals. Manager: assigned branches and delegated permissions. Barista/kitchen: station tickets, preparation, availability. Waiter: tables, service requests, serving. Cashier: POS, payments, shift reconciliation, permitted refunds. Guest: scoped QR session, menu, cart, own orders, service and bill requests; optional loyalty identity. Deny by default; enforce on server, never trust client roles or tenant IDs. Separate platform and tenant permissions.

## 3. Functional requirements and release tiers
| Domain | MVP | Advanced / flagship |
|---|---|---|
| Tenancy | registration, approval, onboarding, branch, roles, session revocation | subscriptions, multi-branch consolidation, quotas |
| Menu | categories, products, variants, modifiers, availability, images, allergens, pricing | recipes, translations, 3D configurable beverages |
| Guest | QR session, independent carts, order, tracking, service requests | group ordering, loyalty, AI Barista, reservations |
| Orders | idempotent submission, immutable price snapshots, state machine, station routing | estimated prep, batching, analytics |
| Staff | live barista/KDS, waiter queue, table state, POS | shifts, attendance, workload forecasts |
| Payments | simulated cash/card ledger, split bills, tips, receipts, refund authorization | provider adapter, signed webhooks, reconciliation, offline resilience |
| Analytics | revenue, order volume, best sellers, date/branch filters | margins, cohorts, anomaly detection, exports |
| Inventory | availability controls | ingredients, recipe yield, stock ledger, batches, expiry, waste, supplier purchasing |
| Floor | table CRUD, QR PNG/PDF, occupancy | 2D drag/drop editor, shared-coordinate 3D twin |
| CRM | feedback and basic promo codes | loyalty, campaigns, customer segmentation, waitlist |
| AI | none required for core MVP | grounded copilot, recommendations, forecasting, approved actions |
| Platform | tenant management, audit | billing, usage, monitoring, support workflows |
| Visual | premium responsive UI and early landing prototype | full cinematic site, 3D product studio, digital twin |

Legacy report documents QR sessions, independent guest orders, idempotency, atomic payments, RBAC, revocation, SSE, onboarding, inventory, promotions, reviews and 19 models. Preserve useful behavior, not the old SQLite/Prisma architecture. Legacy claims 80 E2E and 41 security checks; not independently verified. See docs/reference/LEGACY_PROJECT_WORK.md.

## 4. Architecture
Modular monolith: Next.js App Router + React + TypeScript frontend; FastAPI + Python + Pydantic backend; PostgreSQL + SQLAlchemy 2 or SQLModel (choose one before schema implementation), Alembic migrations, uv; Docker Compose for local services. REST/OpenAPI with generated TS types/client; TanStack Query for server state, local React state or Zustand for complex client state, React Hook Form/Zod for UI validation. Tailwind + accessible primitives (shadcn/Radix as needed). Redis for shared event delivery/cache/jobs only when needed. SSE for one-way order events with reconnect, snapshot and polling fallback; WebSocket only for justified bidirectional needs. Object storage for media/GLB in deployment. Background worker for forecasts and notifications later. No microservices initially.

Suggested layout (create on demand): apps/web/src/{app,features,components,scenes,hooks,lib,styles}; apps/web/public/{models,textures,images}; apps/api/src/{core,modules,ai}; apps/api/{migrations,tests}; assets/blender; docs; scripts; tests/e2e; .agents/skills; .codex; .github/workflows. Root compose.yaml and .env.example at foundation phase. Use a single JS package manager and lockfile; select compatible stable versions at implementation time. Windows PowerShell and Docker Desktop/WSL2 supported; avoid shell-specific assumptions.

## 5. Data design
Tenant and Branch separate; Membership scopes roles to tenant/branch. Entities: User, Session, Role, Permission, Tenant, Branch, Plan, Subscription; Floor, LayoutObject, Table, QRCode, CustomerSession; Category, Product, Variant, Modifier, Recipe, RecipeIngredient; Ingredient, Unit, StockBatch, StockMovement, WasteRecord; Supplier, PurchaseOrder, GoodsReceipt; Order, OrderItem, Payment, Refund, Tip, ServiceRequest; Employee, Shift, Station; CustomerProfile, LoyaltyAccount, Reservation, Review, PromoCode; AIConversation, Insight, ToolExecution, Approval, AuditLog, OutboxEvent, Notification. Introduce only as required.

Use tenant-aware foreign keys/uniqueness and indexes; branch belongs to tenant; derive scope from authenticated membership. Consider RLS defense in depth with transaction-local tenant context and pool isolation tests. Use UTC timestamps and branch timezone for reports. Store currency code and integer minor units for money, decimal quantities and explicit units for recipes; server computes taxes/discounts/totals, snapshots historical prices and recipes. Never use floats for monetary totals. Stock ledger is append-only with compensating movements; define deduction at preparation or fulfillment, reservation/release and cancellation behavior before implementation. Transactional outbox for durable events when needed. Migrations reversible where safe, backups and restore tested.

Order lifecycle proposal: placed → accepted → preparing → ready → served → closed; cancellation rules explicit per state; payment status independent (unpaid/partial/paid/refunded). Station items can progress separately. Enforce transitions server-side with concurrency control and idempotency keys. QR codes identify tables, not permanent authorization; issue expiring scoped guest sessions; isolate guests at same table. Reconcile split payments atomically, reject overpayment unless explicit tip/change rules.

## 6. AI strategy
Start with one orchestrator and typed allowlisted tools, not a swarm. Runtime AI is distinct from development agents. Owner Copilot: read-only sales/stock/margin queries with time range, currency and data provenance. AI Barista: filter real menu availability, preferences and recorded allergens; never guarantee allergy safety or invent ingredients; cart changes require confirmation. Review classification, menu copy and translation as drafts. Inventory agent drafts purchase orders; marketing agent drafts promotions; workforce agent suggests shifts; finance agent flags anomalies; kitchen agent estimates prep; onboarding agent guides setup; invoice extraction creates draft records for review. Later voice ordering uses validated tools. RAG only for unstructured policies/manuals; pgvector optional. Forecast with baselines/time-series models, evaluate against held-out data and disclose uncertainty; insufficient history => no confident forecast. Use OpenAI SDK or Pydantic AI after provider/cost review; LangGraph only for justified durable workflows.

AI tools derive tenant and role from server context; no unrestricted SQL, arbitrary URLs or direct DB writes. Separate read, propose, approve, execute. Approval binds actor, exact payload, expiry and version; revalidate at execution, idempotent and audited. No autonomous refunds, payments, price changes, purchase orders or external messages. Protect against prompt injection in reviews/documents; minimize PII, redact logs, set token/rate budgets, timeout and fallback. Evaluate factual grounding, tenant isolation, tool authorization, injection resistance, forecast error and latency. Core operations remain usable without AI.

## 7. Nonfunctional requirements
Accessibility WCAG 2.2 AA target; keyboard navigation, semantic controls, contrast, reduced motion. Responsive mobile ordering; no WebGL requirement for any business operation. Security: secure httpOnly cookies, CSRF protection where applicable, password hashing (Argon2id or vetted equivalent), rate limits, session expiry/revocation, input validation, CSP, safe uploads, secret management, dependency scans, audit trails. Payment provider handles card data; never store PAN/CVV. Reliability: atomic operations, retries with idempotency, reconnect/resync, backups, observability and health endpoints. Performance targets in DESIGN_SYSTEM.md; API p95 target 300ms for common local read endpoints under documented test load, excluding AI/external calls; measure rather than promise. Privacy retention/deletion and jurisdiction/tax/payment requirements remain open before production.

## 8. Phased roadmap and gates
| Phase | Deliverable / exit gate |
|---|---|
| 00 Planning | approved visual direction, plan, status, scope and decisions |
| 01 Landing | creative playground then full responsive cinematic marketing page; visual review, fallback and build evidence; see docs/phases/01-LANDING_PAGE.md |
| 02 Foundation | API + PostgreSQL Compose, migrations, health, CI, documented local startup |
| 03 Identity | two isolated tenants, branches, roles, onboarding; negative authorization tests |
| 04 Menu | CRUD, variants, modifiers, availability, price validation and guest reads |
| 05 Ordering | QR sessions, cart, idempotent orders, tracking, service requests |
| 06 Operations | station KDS, waiter, POS, simulated payments, receipts; end-to-end order lifecycle |
| 07 Analytics | reconciled revenue, reports, filters and audit |
| 08 Inventory | ingredients, recipes, stock movements, waste, supplier purchasing; concurrency tests |
| 09 Digital twin | 2D editor, shared layout schema, live 3D view; usable 2D fallback |
| 10 AI | read-only copilot, barista, evaluations, no cross-tenant leakage |
| 11 Predictive AI | forecast, insights, approval-bound workflows and replay tests |
| 12 Expansion | loyalty, reservations, campaigns, shifts, subscription controls |
| 13 Release | real integrations if approved, security/performance review, restore drill, deployment docs |

Each phase: inspect → plan → implement → test → independent review → update status → user acceptance. Do not start next phase automatically. Prioritize complete vertical slices over empty folders or mock dashboards. Phase 01 is next; no implementation in this planning package.

## 9. Verification strategy
Frontend: ESLint, TS typecheck, Vitest/Testing Library, Playwright Chromium plus mobile viewport and cross-browser checks as feasible. Backend: Ruff, Pytest, real PostgreSQL integration tests, migration checks. E2E: guest QR to served/paid, duplicate order, simultaneous split payments, expired sessions, cross-tenant ID tampering, unauthorized role, stock cancellation, reconnect, AI approval replay. Visual: screenshots at 360/390, 768, 1440 widths; fixed scroll checkpoints; reduced-motion and WebGL-disabled cases; no horizontal overflow or console errors. CI gates lint/types/tests/build, secret scan and dependency audit. Report commands, exit codes, screenshots and limitations; no invented pass counts.

## 10. Open decisions
Final name, target launch region/currency/tax, payment provider, deployment/budget, asset sourcing/licensing, exact AI model and retention policy, whether subscriptions are real at launch. Resolve only when phase requires; do not block landing prototype on these. Design details in DESIGN_SYSTEM.md; execution workflow in AGENT_WORKFLOW.md.

Landing creative constraint: no miniature café or diorama; use photorealistic coffee objects and operational motion graphics. The separate future digital twin remains in scope pending its own design review.
