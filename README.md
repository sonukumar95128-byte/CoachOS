# CoachOS

CoachOS is a multi-tenant CRM & webinar-management SaaS for coaches, consultants, trainers and webinar businesses. It runs the full funnel — **Lead → Webinar → Call → Sales → Student** — in one workspace per organization.

Built with Next.js 16 (App Router), TypeScript, Tailwind CSS v4, Prisma 7 + PostgreSQL, and Auth.js v5.

Full docs: [`docs/ARCHITECTURE.md`](./docs/ARCHITECTURE.md) · [`docs/ERD.md`](./docs/ERD.md) · [`docs/ROADMAP.md`](./docs/ROADMAP.md) · [`docs/DEPLOYMENT.md`](./docs/DEPLOYMENT.md) · [`docs/TESTING.md`](./docs/TESTING.md)

## Modules shipped in this build

| Module | What it does |
|---|---|
| **Dashboard** | KPIs (leads, attendance %, CPL/CPR/CPS, ROAS, profit), lead-volume trend, sales funnel, team performance, date-range filter |
| **Leads CRM** | Create/edit, search & filter, tags, notes, activity timeline, duplicate detection, CSV import/export, lead scoring |
| **Form Builder** | Public lead-capture forms (`/f/[slug]`) with a custom thank-you page; every submission auto-creates a lead |
| **Webinars** | Create webinars, track registrations/attendance/revenue/conversion % per webinar |
| **Calling** | Mobile-first call queue, one-tap Call/WhatsApp/SMS, outcome logging that advances lead status |
| **Sales Pipeline** | Kanban board across all 12 lead stages + stage-to-stage conversion % (based on real funnel-reach history) |
| **Batches** | L1/L2 cohort management, student roster, progress/attendance, assignments |
| **Marketing** | Spend, leads, registrations, sales, CPL/CPR/CPS/ROAS by channel (Meta/Google/YouTube/Organic/Referral) |
| **Revenue** | Gross/net revenue, refunds, spend, team salary, other expenses, profit, monthly cash flow |
| **Reports** | By source, by caller, by webinar, by batch |
| **Automation** | WhatsApp/Email/SMS trigger rules (registration, reminder, missed webinar, purchase, ...) |
| **Team & Roles** | 8 built-in roles with per-module access control, invite flow |
| **Multi-tenant, dark mode, mobile responsive** | Every table/board/queue works down to a phone; light/dark theme via `next-themes` |

See [`docs/ROADMAP.md`](./docs/ROADMAP.md) for what's intentionally out of scope in this build (AI features, live Zoom/Meta/WhatsApp API integrations, drag-and-drop form builder UI, Razorpay/Stripe checkout, white-label theming) and the path to production.

## Getting started

### 1. Database

Point `DATABASE_URL` at a PostgreSQL 14+ database — a Supabase project in production, or local Postgres in dev:

```bash
cp .env.example .env
# edit .env: DATABASE_URL, AUTH_SECRET
```

```bash
npm install
npm run db:push     # create tables from prisma/schema.prisma
npm run db:seed     # seed a demo organization with ~140 leads, webinars, batches, payments...
```

### 2. Run

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). You'll be redirected to `/login`.

### Demo logins

All seeded users share the password `password123`:

| Email | Role |
|---|---|
| coach@coachos.dev | Coach (full access) |
| admin@coachos.dev | Super Admin |
| marketing@coachos.dev | Marketing Manager |
| sales@coachos.dev | Sales Manager |
| caller1@coachos.dev / caller2@coachos.dev | Caller |
| counsellor@coachos.dev | Counsellor |
| trainer@coachos.dev | Trainer |
| accountant@coachos.dev | Accountant |

### Other scripts

```bash
npm run build       # prisma generate + next build
npm run lint
npm run db:studio   # Prisma Studio GUI
```

## Tech stack

- **Frontend**: Next.js 16 (App Router, Server Components, Server Actions), TypeScript, Tailwind CSS v4, Radix UI primitives (hand-rolled shadcn-style component library — `src/components/ui/`), Recharts.
- **Backend**: Next.js Route Handlers + Server Actions, Prisma 7 (driver-adapter mode, `@prisma/adapter-pg`), PostgreSQL.
- **Auth**: Auth.js v5, credentials (email + password) provider today; Google OAuth / OTP are one config change away — see `docs/ROADMAP.md`.
- **Multi-tenancy**: every business table carries `organizationId`; all queries are scoped through `requireUser()` → `session.user.organizationId`. See `docs/ARCHITECTURE.md` for the production RLS plan.

## Project structure

```
prisma/schema.prisma        Full multi-tenant data model (30+ models)
prisma/seed.ts               Demo data generator
src/auth.ts                  Auth.js config (credentials provider, JWT session)
src/proxy.ts                 Route protection (Next 16's renamed middleware)
src/lib/                     Prisma client, session/permission helpers, per-module query functions
src/components/ui/           Design-system primitives (button, card, table, dialog, ...)
src/components/app-shell/    Sidebar, topbar, nav config
src/components/dashboard/    Chart components used on the dashboard
src/app/login/               Public login page
src/app/f/[slug]/            Public lead-capture form pages
src/app/(app)/               Authenticated app shell + one folder per module
src/app/api/                 Auth route handler, leads CSV export
```

Full breakdown in [`docs/ARCHITECTURE.md`](./docs/ARCHITECTURE.md).
