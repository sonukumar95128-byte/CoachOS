# Deployment guide

## Target: Vercel (app) + Supabase (Postgres)

### 1. Provision Supabase

1. Create a project at supabase.com.
2. Project Settings → Database → Connection string → URI (use the **pooled** connection string with `?pgbouncer=true` for the app's runtime connection; use the **direct** connection string for running migrations).
3. Copy both into your environment as `DATABASE_URL` (pooled, for the app) — Prisma's driver-adapter (`@prisma/adapter-pg`) talks to Postgres directly, so a single pooled URL works for both app traffic and `prisma db push`/`migrate` in most setups; split them only if you hit connection-limit errors under migration load.

### 2. Row Level Security (do this before go-live)

The app currently enforces tenant isolation in application code (`organizationId` on every query — see `docs/ARCHITECTURE.md`). Supabase gives you a second, database-level layer for free:

```sql
-- Example for the Lead table; repeat the pattern per tenant-scoped table.
alter table "Lead" enable row level security;

create policy "tenant_isolation_leads" on "Lead"
  using (organization_id = current_setting('app.current_org_id', true)::text);
```

Set `app.current_org_id` per request. With Prisma's driver adapter, the cleanest hook is a `pg` client middleware that runs `SET app.current_org_id = $1` at the start of each request-scoped connection — this requires a request-scoped Prisma client rather than the current global singleton (`src/lib/prisma.ts`). Track this as a pre-launch task.

### 3. Environment variables (Vercel project settings)

```
DATABASE_URL=<supabase pooled connection string>
AUTH_SECRET=<openssl rand -base64 32>
NEXTAUTH_URL=https://your-domain.com
NEXT_PUBLIC_SUPABASE_URL=<if using Supabase Storage/Auth>
NEXT_PUBLIC_SUPABASE_ANON_KEY=<...>
SUPABASE_SERVICE_ROLE_KEY=<server-only, never expose to client>
```

### 4. Build & deploy

Vercel auto-detects Next.js. The `build` script already runs `prisma generate` before `next build` (`package.json`), so no extra build-command configuration is needed. Run migrations as a separate, explicit step — **not** automatically on every deploy:

```bash
npx prisma migrate deploy   # against the direct (non-pooled) connection string
```

### 5. Backups & restore

Supabase takes automatic daily backups on paid plans (point-in-time recovery on Pro+). For an additional safety net independent of the platform:

```bash
pg_dump "$DIRECT_DATABASE_URL" -Fc -f backup-$(date +%F).dump
pg_restore -d "$DIRECT_DATABASE_URL" backup-2026-07-07.dump
```

Schedule the `pg_dump` step as a cron job (GitHub Actions scheduled workflow or Supabase's own backup retention) and store dumps somewhere other than the same Supabase project.

### 6. Audit trail & activity logs

`ActivityLog` already records org-scoped mutations where instrumented; extend `requireUser()`-gated Server Actions to write an `ActivityLog` row on every sensitive action (role change, payment refund, user deactivation) as you build those flows out.

## Local development (this repo, as shipped)

This build runs against local PostgreSQL 16 rather than a hosted Supabase project — see `docs/ARCHITECTURE.md` for why. To reproduce:

```bash
sudo service postgresql start
sudo -u postgres psql -c "ALTER USER postgres PASSWORD 'postgres';"
sudo -u postgres psql -c "CREATE DATABASE coachos;"
cp .env.example .env   # DATABASE_URL already points at this local DB
npm install
npm run db:push
npm run db:seed
npm run dev
```
