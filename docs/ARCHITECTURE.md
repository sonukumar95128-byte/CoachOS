# Architecture

## System overview

CoachOS is a single Next.js application (App Router) that serves both the UI and the API surface:

- **Server Components** fetch data directly via Prisma inside `src/lib/queries/*` — no separate REST/GraphQL layer for internal pages.
- **Server Actions** (`"use server"` files, one per module: `src/app/(app)/<module>/actions.ts`) handle all mutations — create lead, log a call, toggle automation, etc. They run on the server, are POST-only, and are the only write path into the database from the UI.
- **Route Handlers** (`src/app/api/**/route.ts`) exist only where a non-React-Server-Function response is needed: the Auth.js callback route and the CSV export endpoint (`/api/leads/export`, needs to stream a `text/csv` response).
- **Public routes** (`/login`, `/f/[slug]`) are excluded from auth in `src/proxy.ts` (Next.js 16 renamed `middleware.ts` to `proxy.ts` — see `AGENTS.md`).

```
Browser
  │
  ├─ Server Component page  ──►  src/lib/queries/*.ts  ──►  Prisma  ──►  Postgres
  │
  ├─ <form action={serverAction}>  ──►  src/app/(app)/*/actions.ts  ──►  Prisma  ──►  Postgres
  │                                          │
  │                                          └─► revalidatePath() → UI refetches
  │
  └─ /api/leads/export, /api/auth/*  ──►  Route Handlers
```

## Multi-tenancy

Every business-data model (`Lead`, `Webinar`, `Call`, `Batch`, `Payment`, ...) has an `organizationId` foreign key. There is no shared/global business data.

- `src/lib/session.ts` → `requireUser()` reads the Auth.js session and returns `{ id, role, organizationId }`, redirecting to `/login` if absent.
- Every query function in `src/lib/queries/*` takes `organizationId` as its first argument and includes it in the Prisma `where` clause — this is the tenant boundary today.
- **Production hardening**: the schema is Postgres-shaped for Supabase. To move from "trusted server-side filtering" to defense-in-depth, add Postgres Row Level Security policies keyed off a `current_setting('app.current_org_id')` session variable set per-request (see `docs/DEPLOYMENT.md`). This is the single highest-leverage security addition before onboarding real customer data.

## Auth

Auth.js v5 (`src/auth.ts`), JWT session strategy, Credentials provider (email + bcrypt password hash). `role` and `organizationId` are embedded in the JWT via the `jwt`/`session` callbacks so every Server Component can read them from `auth()` without a DB round-trip.

Adding Google OAuth or OTP is additive: add a provider to the `providers` array in `src/auth.ts` (Google needs `GOOGLE_CLIENT_ID`/`GOOGLE_CLIENT_SECRET`; OTP needs an SMS/email provider integration — see `docs/ROADMAP.md`).

## Role-based access

`src/lib/permissions.ts` defines 12 module keys and which of the 8 roles (`SUPER_ADMIN`, `COACH`, `MARKETING_MANAGER`, `SALES_MANAGER`, `CALLER`, `COUNSELLOR`, `TRAINER`, `ACCOUNTANT`) can see each. The sidebar/topbar filter nav items through `modulesForRole()`. This is UI-level gating today — pages don't yet re-check `canAccess()` server-side before rendering, which is a fast follow (see roadmap).

## Data layer

Prisma 7 in **driver-adapter mode** (`@prisma/adapter-pg` + `pg`), not the classic query-engine binary. This is a Prisma 7 breaking change from earlier versions: `datasource.url` can no longer live in `schema.prisma`; the connection is built in code (`src/lib/prisma.ts`) and migrations read `DATABASE_URL` via `prisma.config.ts`. See `AGENTS.md` for the pointer to the bundled Next.js docs that flagged this class of breaking change.

The generated client lives at `src/generated/prisma` (gitignored, regenerated via `postinstall`/`prisma generate`).

## Folder structure

```
prisma/
  schema.prisma        30+ models: Organization, User, Lead + CRM support tables,
                        Form/FormField/FormSubmission, Webinar/WebinarRegistration,
                        Call, Batch/BatchStudent/Assignment, Campaign/MarketingSpend,
                        Payment/Expense/DailyTarget, AutomationRule, Notification, ActivityLog
  seed.ts               Demo data (one organization, 9 users across all roles, ~140 leads
                        distributed across every funnel stage, webinars, batches, payments)

src/
  auth.ts               Auth.js config
  proxy.ts               Route protection
  lib/
    prisma.ts            Prisma client singleton (driver adapter)
    session.ts            requireUser()
    permissions.ts        Role → module access map
    lead-status.ts         Lead status / call outcome enums + display metadata
    utils.ts               cn(), currency/number/percent formatters
    queries/                One file per module: dashboard.ts, leads.ts, webinars.ts,
                            calling.ts, pipeline.ts, batches.ts, marketing.ts, revenue.ts,
                            reports.ts — all pure functions, all organizationId-scoped
  components/
    ui/                   Design-system primitives (Radix-based, shadcn-style, hand-rolled
                          because the shadcn CLI needs network access to ui.shadcn.com,
                          unavailable in this build environment)
    app-shell/             Sidebar, topbar, nav config
    dashboard/, marketing/, revenue/, leads/   Chart & module-specific components
  app/
    login/                Public login page + Server Action
    f/[slug]/               Public lead-capture form + submission Server Action
    (app)/                 Authenticated shell (src/app/(app)/layout.tsx) + one route
                          per module, each with its own actions.ts for mutations
    api/
      auth/[...nextauth]/  Auth.js route handler
      leads/export/         CSV export
```

## Why Postgres locally instead of SQLite

The spec targets Supabase/Postgres/RLS specifically. Rather than build against SQLite and paper over the gap, this build provisions a real local PostgreSQL 16 instance and runs Prisma against it in `postgresql` mode end-to-end — the schema, migrations, and every query are already Supabase-compatible. Moving to Supabase in production is a `DATABASE_URL` change plus the RLS policies described in `docs/DEPLOYMENT.md`, not a schema rewrite.
