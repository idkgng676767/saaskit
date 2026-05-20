# SaasKit 🚀

> Open-source multi-tenant SaaS boilerplate. Ship your SaaS in days, not months.

**Auth · Multi-tenancy · Billing · Teams · Audit logs** — all pre-built. You bring the product idea.

---

## Stack

| Layer | Choice |
|---|---|
| Framework | Next.js 14 (App Router) |
| Database | PostgreSQL + Prisma |
| Auth | Auth.js v5 (Credentials + Google + GitHub) |
| Billing | Stripe (subscriptions + customer portal) |
| Email | Resend |
| Styling | Tailwind CSS + Radix UI |
| Deployment | Vercel + Railway (or Supabase) |

---

## Features

- **Auth** — Email/password, magic links, Google, GitHub OAuth. Email verification. Password reset.
- **Multi-tenancy** — Workspace model: one user → many orgs. Slug-based routing.
- **Teams** — Invite by email, role-based access (Owner / Admin / Member), remove members.
- **Billing** — Stripe subscriptions with Free / Pro / Enterprise tiers. Customer portal. Webhook handling.
- **Onboarding** — New user flow: create org → invite team → pick plan.
- **Audit logs** — Every important action is logged per org.
- **Env validation** — App crashes at startup with a clear message if misconfigured.

---

## Getting started

### 1. Clone & install

```bash
git clone https://github.com/you/saaskit.git
cd saaskit
npm install
```

### 2. Set up environment variables

```bash
cp .env.example .env
```

Fill in `.env` (see [Environment Variables](#environment-variables) below).

### 3. Set up the database

```bash
npm run db:push     # push schema to your DB
npm run db:seed     # optional: seed test data
```

### 4. Set up Stripe

```bash
# Install Stripe CLI, then:
stripe listen --forward-to localhost:3000/api/webhooks/stripe
```

Copy the webhook signing secret into `STRIPE_WEBHOOK_SECRET`.

### 5. Run

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

---

## Environment variables

```env
# App
NEXT_PUBLIC_APP_URL=http://localhost:3000
AUTH_SECRET=generate-with-openssl-rand-base64-32

# Database
DATABASE_URL=postgresql://user:pass@localhost:5432/saaskit

# OAuth (optional — remove providers you don't want)
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
GITHUB_CLIENT_ID=
GITHUB_CLIENT_SECRET=

# Stripe
STRIPE_SECRET_KEY=sk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...
STRIPE_PRO_PRICE_ID=price_...
STRIPE_ENTERPRISE_PRICE_ID=price_...

# Email
RESEND_API_KEY=re_...
```

---

## Project structure

```
saaskit/
├── prisma/
│   └── schema.prisma        # DB schema (User, Org, Member, Invite, Subscription, AuditLog)
├── src/
│   ├── app/
│   │   ├── auth/            # Login, signup, verify-email pages
│   │   ├── dashboard/       # Main app shell
│   │   │   ├── onboarding/  # New user flow
│   │   │   └── settings/
│   │   │       ├── billing/ # Plan management, upgrade/downgrade
│   │   │       └── team/    # Members, invites, roles
│   │   └── api/
│   │       ├── auth/        # Auth.js handlers
│   │       ├── invites/     # Accept invite endpoint
│   │       ├── orgs/        # Org CRUD
│   │       └── webhooks/
│   │           └── stripe/  # Stripe webhook handler
│   ├── lib/
│   │   ├── auth/            # Auth.js config, schemas
│   │   ├── billing/         # Stripe helpers, plans, webhook sync
│   │   ├── db/              # Prisma client singleton
│   │   ├── email/           # Transactional email (Resend)
│   │   └── orgs/            # Org/team/invite business logic
│   ├── components/
│   │   ├── ui/              # Headless Radix + Tailwind components
│   │   ├── auth/            # Login/signup forms
│   │   ├── billing/         # Pricing cards, upgrade banners
│   │   └── team/            # Member table, invite modal
│   ├── types/               # Shared TypeScript types
│   ├── hooks/               # React hooks (useOrg, useSubscription, etc.)
│   └── middleware.ts        # Auth guard + org-scoped routing
```

---

## Roadmap

- [ ] CLI: `npx create-saaskit@latest`
- [ ] SSO / SAML (Pro)
- [ ] Advanced RBAC with permissions matrix (Pro)
- [ ] SOC2-ready audit log export (Enterprise)
- [ ] Usage-based billing hooks
- [ ] Admin dashboard
- [ ] E2E tests (Playwright)

---

## Contributing

PRs welcome! See [CONTRIBUTING.md](./CONTRIBUTING.md). Tag issues with `good first issue` to help new contributors get started.

---

## License

MIT
