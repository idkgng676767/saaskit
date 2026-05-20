// src/lib/billing/stripe.ts
import Stripe from "stripe";
import { db } from "@/lib/db";

export const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: "2024-06-20",
  typescript: true,
});

export const PLANS = {
  FREE: {
    id: "FREE",
    name: "Free",
    price: 0,
    stripePriceId: null,
    limits: { members: 3, projects: 1 },
  },
  PRO: {
    id: "PRO",
    name: "Pro",
    price: 29,
    stripePriceId: process.env.STRIPE_PRO_PRICE_ID!,
    limits: { members: 25, projects: 10 },
  },
  ENTERPRISE: {
    id: "ENTERPRISE",
    name: "Enterprise",
    price: 99,
    stripePriceId: process.env.STRIPE_ENTERPRISE_PRICE_ID!,
    limits: { members: Infinity, projects: Infinity },
  },
} as const;

// ─── Checkout ─────────────────────────────────

export async function createCheckoutSession({
  orgId,
  priceId,
  returnUrl,
}: {
  orgId: string;
  priceId: string;
  returnUrl: string;
}) {
  const subscription = await db.subscription.findUniqueOrThrow({
    where: { orgId },
  });

  const session = await stripe.checkout.sessions.create({
    customer: subscription.stripeCustomerId,
    mode: "subscription",
    payment_method_types: ["card"],
    line_items: [{ price: priceId, quantity: 1 }],
    success_url: `${returnUrl}?success=true`,
    cancel_url: `${returnUrl}?canceled=true`,
    subscription_data: {
      metadata: { orgId },
    },
  });

  return session;
}

// ─── Customer portal ──────────────────────────

export async function createPortalSession({
  orgId,
  returnUrl,
}: {
  orgId: string;
  returnUrl: string;
}) {
  const subscription = await db.subscription.findUniqueOrThrow({
    where: { orgId },
  });

  const session = await stripe.billingPortal.sessions.create({
    customer: subscription.stripeCustomerId,
    return_url: returnUrl,
  });

  return session;
}

// ─── Webhook handler ──────────────────────────

export async function handleStripeWebhook(payload: string, sig: string) {
  const event = stripe.webhooks.constructEvent(
    payload,
    sig,
    process.env.STRIPE_WEBHOOK_SECRET!
  );

  switch (event.type) {
    case "customer.subscription.created":
    case "customer.subscription.updated": {
      const sub = event.data.object as Stripe.Subscription;
      await syncSubscription(sub);
      break;
    }

    case "customer.subscription.deleted": {
      const sub = event.data.object as Stripe.Subscription;
      await db.subscription.update({
        where: { stripeCustomerId: sub.customer as string },
        data: { status: "CANCELED", plan: "FREE" },
      });
      break;
    }

    case "invoice.payment_failed": {
      const invoice = event.data.object as Stripe.Invoice;
      await db.subscription.update({
        where: { stripeCustomerId: invoice.customer as string },
        data: { status: "PAST_DUE" },
      });
      break;
    }
  }

  return { received: true };
}

async function syncSubscription(sub: Stripe.Subscription) {
  const priceId = sub.items.data[0]?.price.id;
  const plan = Object.values(PLANS).find((p) => p.stripePriceId === priceId);

  await db.subscription.update({
    where: { stripeCustomerId: sub.customer as string },
    data: {
      stripeSubscriptionId: sub.id,
      stripePriceId: priceId,
      plan: (plan?.id ?? "FREE") as any,
      status: sub.status.toUpperCase() as any,
      currentPeriodStart: new Date(sub.current_period_start * 1000),
      currentPeriodEnd: new Date(sub.current_period_end * 1000),
      cancelAtPeriodEnd: sub.cancel_at_period_end,
    },
  });
}
