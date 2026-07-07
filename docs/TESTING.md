# Testing strategy

## What's verified in this build

Every module was manually verified end-to-end against real seeded data in a running instance (not just `tsc`/build success): login as each of the 9 demo roles, navigate every module, exercise the primary write path per module (create lead, log a call, change lead status, create webinar, create automation rule, invite a team member, submit a public form), and confirm the resulting DB state and UI update. Desktop, mobile (390px) and dark-mode viewports were checked visually for the dashboard and the calling queue specifically, since those are the two views most likely to be used on a phone.

`npm run build` (typecheck + Next.js build) and `npm run lint` (ESLint, zero warnings/errors) both pass and should gate every PR.

## Recommended test pyramid going forward

No automated test suite is included yet — for a codebase this size, the highest-leverage additions in order:

1. **Unit tests for `src/lib/queries/*` and `src/lib/permissions.ts`.**
   These are pure(ish) functions (Prisma calls aside) doing the actual business math — funnel conversion %, CPL/CPR/CPS/ROAS, cash-flow bucketing. A wrong formula here is a wrong number on someone's revenue dashboard. Use **Vitest** with a test Postgres database (or `prisma-mock`/`vitest-mock-extended` for the pure-calculation functions that don't need a real DB).

2. **Server Action tests.** Each `actions.ts` is a natural integration-test boundary: call `createLead(formData)` against a test database, assert the `Lead` + `LeadActivity` + `LeadStageHistory` rows it should produce. This is where multi-tenancy bugs (querying without `organizationId`) get caught cheaply.

3. **E2E smoke tests with Playwright.** The manual verification pass for this build used ad hoc Playwright scripts (login → navigate → screenshot → assert no console errors) — formalize the highest-value ones as a real Playwright test suite:
   - Login → dashboard renders KPIs
   - Create lead → appears in list → detail page loads
   - Log a call → lead status advances correctly
   - Submit a public form → lead created with correct source/campaign
   - Kanban conversion percentages are internally consistent (each stage's reach ≤ previous stage's)

4. **RLS policy tests**, once Row Level Security ships (`docs/DEPLOYMENT.md`) — a query as tenant A must never return tenant B's rows even if application code forgets the `organizationId` filter. Write these against two seeded organizations specifically to catch cross-tenant leaks.

## CI

Suggested minimum GitHub Actions workflow once tests exist:

```yaml
- run: npm ci
- run: npm run lint
- run: npm run build
- run: npm run test        # once Vitest/Playwright are added
```

Run `prisma migrate deploy` against an ephemeral Postgres service container (or `prisma db push`) before the test step so integration tests hit a real schema.
