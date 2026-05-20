# Data Flows — SaasKit

This document describes the main runtime flows and where to look in the code.

## 1) Auth (login / signup)

- Signup (credentials or OAuth):
  1. User submits form → NextAuth (`src/lib/auth/config.ts`).
  2. For credentials, `authorize()` validates with `loginSchema`, finds user via `db.user.findUnique`, checks `bcrypt.compare`.
  3. On createUser event NextAuth triggers `sendWelcomeEmail` (via `src/lib/email/index.ts`).
  4. Session is a JWT; middleware uses `auth()` to attach user info on requests.

Files: `src/lib/auth/config.ts`, `src/lib/db/index.ts`, `src/lib/email/index.ts`, `src/middleware.ts`.

## 2) Invite flow (invite → accept)

- Invite creation:
  1. Admin calls invite endpoint (UI) → `src/lib/orgs/service.ts::inviteMember()`.
  2. `inviteMember()` upserts `Invite` in DB and calls `sendInviteEmail()`.
  3. `sendInviteEmail()` uses Resend to email a link containing the invite token.

- Invite acceptance:
  1. Recipient clicks link → client calls `POST /api/invites/{token}`.
  2. Route `src/app/api/invites/[token]/route.ts` runs `auth()` to get current user.
  3. Calls `acceptInvite()` which validates the token, creates a `Member` (transaction), updates `Invite.acceptedAt`.

Files: `src/lib/orgs/service.ts`, `src/lib/email/index.ts`, `src/app/api/invites/[token]/route.ts`, `prisma/schema.prisma`.

## 3) Org creation & initial billing

- New org creation (`createOrg`):
  1. `createOrg()` generates a slug, creates the Org record, creates a `Member` (owner) and a `Subscription` record.
  2. To create the Stripe customer it calls `createStripeCustomer()` which imports `src/lib/billing/stripe.ts` and calls `stripe.customers.create()`.

Files: `src/lib/orgs/service.ts`, `src/lib/billing/stripe.ts`, `prisma/schema.prisma`.

## 4) Billing lifecycle & webhooks

- Checkout/Portal:
  - `createCheckoutSession()` and `createPortalSession()` use `stripe` client and the `Subscription` DB record's `stripeCustomerId`.

- Webhook handling:
  1. Stripe → `POST /api/webhooks/stripe` (`src/app/api/webhooks/stripe/route.ts`).
  2. Handler reads raw body and `stripe-signature` header and calls `handleStripeWebhook(payload, sig)`.
  3. `handleStripeWebhook` uses `stripe.webhooks.constructEvent` with `STRIPE_WEBHOOK_SECRET` to verify the event, then updates `db.subscription` accordingly (syncSubscription).

Important events: `customer.subscription.created`, `customer.subscription.updated`, `customer.subscription.deleted`, `invoice.payment_failed`.

Files: `src/lib/billing/stripe.ts`, `src/app/api/webhooks/stripe/route.ts`, `prisma/schema.prisma`.

## 5) Email & notifications

- All transactional emails are in `src/lib/email/index.ts` and use Resend. Key messages: welcome, invite, password reset.

## 6) Database interactions

- All DB operations go through `db` (singleton in `src/lib/db/index.ts`).
- Key DB models: `User`, `Org`, `Member`, `Invite`, `Subscription`, `AuditLog` (see `prisma/schema.prisma`).

## 7) Security & validation

- Env validation: `src/lib/env.ts` (zod schema) — app throws on invalid values.
- Middleware enforces auth + redirects (`src/middleware.ts`).
- Stripe webhook is verified using `STRIPE_WEBHOOK_SECRET`.

---

Refer to `diagrams.mmd` for sequence diagrams illustrating Auth, Invite acceptance, and Stripe webhook flows.