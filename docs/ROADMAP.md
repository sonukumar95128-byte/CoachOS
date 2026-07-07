# Product roadmap

## Shipped in this build

Multi-tenant schema · Auth (email/password) · Dashboard · Leads CRM (CRUD, tags, notes, timeline, CSV import/export, duplicate flagging, lead scoring) · Form Builder (fixed field set + public submission) · Webinars (CRUD + attendance/conversion stats) · Calling dashboard (mobile-first, call/WhatsApp/SMS, outcome logging) · Sales Pipeline (Kanban + real conversion %) · Batches (students, progress, assignments) · Marketing dashboard (by channel) · Revenue dashboard (cash flow, expenses) · Reports (by source/caller/webinar/batch) · Automation rules (CRUD + toggle, no delivery) · Team & Roles (8 roles, invite flow, module-level nav gating) · Dark/light mode · Mobile responsive throughout.

## Immediate next milestones (production readiness)

1. **Postgres Row Level Security.** Queries are currently scoped by `organizationId` in application code only. Add RLS policies (`docs/DEPLOYMENT.md` has the pattern) so a bug in one query can't leak cross-tenant data — this is the top priority before any real customer data touches the database.
2. **Server-side permission enforcement.** `canAccess(role, module)` exists in `src/lib/permissions.ts` and gates the *nav*, but individual pages/Server Actions don't call it yet. Add a `requireModule(user, "revenue")` guard at the top of each page/action.
3. **Google & OTP login.** Auth.js already supports adding providers with a few lines in `src/auth.ts`. Needs: a Google Cloud OAuth client, and an SMS provider (e.g. MSG91, Twilio Verify) wired into a custom OTP provider.
4. **Real payments.** `Payment` rows are created directly today (seed data, or manually). Wire Razorpay/Stripe webhooks to a `POST /api/webhooks/razorpay` route that verifies the signature and creates the `Payment` + advances `Lead.status`.
5. **Drag-and-drop form builder UI.** Forms currently ship with a fixed field set (name/mobile/WhatsApp/email/city) created server-side. The `FormField` model already supports arbitrary field types/order — the missing piece is a builder UI (`@dnd-kit/sortable` is the natural fit with the existing component library).

## Integrations (stubbed schema, no live connection yet)

- **Zoom / Google Meet attendance import** — `WebinarRegistration.joinTime/leaveTime/watchTimeMinutes` are ready to receive Zoom Webhook or Google Meet API data; today they're only populated by the seed script.
- **WhatsApp Business API / n8n / generic webhooks** — `AutomationRule` stores channel/trigger/template; there's no dispatcher yet. A queue worker (or an n8n workflow triggered from a webhook on lead-status-change) is the natural implementation, keeping delivery logic out of the request path.
- **Meta Lead Ads / Google Sheets sync** — `Lead` already has every UTM/fbclid/gclid field; the missing piece is a scheduled ingestion job per organization.

## AI features (Module 14 — not started)

AI Lead Scoring, AI Follow-up Suggestions, AI Call Summary, AI Sales Insights, AI Revenue Forecast, AI Dashboard Assistant. `Lead.score` exists as a plain integer today (seeded randomly) — a real implementation would compute it from engagement signals (call outcomes, webinar attendance, response time) via a scheduled job, with an LLM call for the qualitative features (call summaries, follow-up suggestions, a chat-style dashboard assistant grounded in the org's own data via the existing query layer).

## White-label & billing

`Organization.whiteLabel` and `Organization.plan`/`planEndsAt` exist in the schema as the hook points for a future billing integration (Stripe Billing / Razorpay Subscriptions) and per-tenant theming (the `brandColor` field is already read into nothing yet — wiring it into the Tailwind theme via CSS variables at the layout level is a small follow-up).

## Testing & ops

See `docs/TESTING.md` for the testing strategy and `docs/DEPLOYMENT.md` for the Vercel + Supabase deployment guide, including backup/restore and audit-log retention notes.
