# Component Map — SaasKit

Mapping of key files/folders to responsibilities:

- `prisma/schema.prisma` — canonical data model (User, Org, Member, Invite, Subscription, AuditLog).
- `src/lib/db/index.ts` — Prisma client singleton used by services and NextAuth Adapter.
- `src/lib/env.ts` — environment validation and typed `env` export.
- `src/lib/auth/config.ts` — NextAuth config, providers (Google/GitHub/Credentials), callbacks, events.
- `src/lib/auth/schemas.ts` — input validation for auth endpoints (login/signup) (search for file in repo).
- `src/lib/orgs/service.ts` — business logic for org lifecycle, member management, invites, audit logs.
- `src/lib/billing/stripe.ts` — Stripe client, PLANS config, checkout/portal helpers, webhook sync.
- `src/lib/email/index.ts` — Resend email helpers (welcome, invite, reset).
- `src/app/api/webhooks/stripe/route.ts` — webhook endpoint; delegates verification + handling.
- `src/app/api/invites/[token]/route.ts` — invite acceptance route (auth required).
- `src/middleware.ts` — global route matcher + auth guard.
- `src/components` — UI components (Radix + Tailwind) used by pages.

Use this map when navigating the codebase or when implementing feature changes. It keeps service boundaries clear (API routes thin, logic in `src/lib/*`).