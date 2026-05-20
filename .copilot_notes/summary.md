# SaasKit — Project Summary

SaasKit is a multi-tenant SaaS boilerplate built with Next.js (App Router), Prisma, Auth.js (NextAuth v5), Stripe, and Resend. It provides out-of-the-box:

- Auth (credentials + OAuth + email verification)
- Multi-tenant org model (Org, Member, Invite)
- Teams & invites with role-based membership (Owner / Admin / Member)
- Billing (Stripe subscriptions, checkout, portal, webhook sync)
- Transactional email (Resend)
- Audit logs for important org actions
- Strict env validation on startup

Core services and entry points

- `src/lib/auth/config.ts`: NextAuth configuration, providers, JWT sessions, createUser event triggers.
- `src/lib/db/index.ts`: Prisma client singleton (shared throughout the app).
- `src/lib/orgs/service.ts`: Org lifecycle, invites, member management, audit logs.
- `src/lib/billing/stripe.ts`: Stripe client, checkout/portal helpers, webhook sync logic.
- `src/lib/email/index.ts`: Resend-based email helpers (welcome, invite, password reset).
- `src/app/api/webhooks/stripe/route.ts`: Stripe webhook entrypoint (constructs event and delegates to billing handler).
- `src/app/api/invites/[token]/route.ts`: Accept invite endpoint (auth required).
- `src/middleware.ts`: Auth guard + route protection.
- `prisma/schema.prisma`: authoritative data model (User, Org, Member, Invite, Subscription, AuditLog).

Why this shape?

- Single place for business logic: `src/lib/*` contains services that the API routes call, keeping handlers thin.
- Webhooks and external side-effects (Stripe, Resend) are isolated in dedicated files so they can be tested or stubbed.
- Env validation is done early (`src/lib/env.ts`) to fail fast on misconfiguration.

Quick dev notes

- Use `npm run db:push` / `npm run db:seed` for DB setup.
- Stripe requires `STRIPE_WEBHOOK_SECRET` and `STRIPE_SECRET_KEY`.
- Resend requires `RESEND_API_KEY`.
- Auth.js (NextAuth) uses `PrismaAdapter(db)` — user creation triggers a welcome email via an event.
