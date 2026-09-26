import type Stripe from "stripe";
import { normalizeEmail } from "@/lib/magic-link";
import { defaultClient, type KvClient } from "@/lib/redis";
import type { Plan } from "@/lib/plan";

/**
 * Stripe subscription state, persisted in Upstash Redis.
 *
 * This is the one deliberate exception to "no database": a webhook needs
 * somewhere durable to land so that Pro status survives past the event that
 * granted it, which a stateless JWT cannot do on its own. Everything else in
 * this app still lives in localStorage or an env allowlist.
 */
export interface Entitlement {
  /** "pro" while the subscription is active or trialing, "free" otherwise. */
  plan: Plan;
  stripeCustomerId: string;
  stripeSubscriptionId: string;
  /** Raw Stripe subscription status, kept for support/debugging. */
  status: string;
  priceId: string;
  updatedAt: string;
}

/** Subscription statuses that count as Pro. Everything else downgrades to Free. */
const ACTIVE_STATUSES = new Set(["active", "trialing"]);

function entitlementKey(email: string): string {
  return `entitlement:${normalizeEmail(email)}`;
}

function customerIndexKey(customerId: string): string {
  return `stripe-customer:${customerId}`;
}

export async function getEntitlement(
  email: string,
  client: KvClient = defaultClient(),
): Promise<Entitlement | null> {
  return client.get<Entitlement>(entitlementKey(email));
}

export async function setEntitlement(
  email: string,
  entitlement: Entitlement,
  client: KvClient = defaultClient(),
): Promise<void> {
  await client.set(entitlementKey(email), entitlement);
  // The customer id is what subscription events carry, not the email, so a
  // second index is required to resolve which account a webhook is about.
  await client.set(customerIndexKey(entitlement.stripeCustomerId), normalizeEmail(email));
}

export async function getEmailByCustomerId(
  customerId: string,
  client: KvClient = defaultClient(),
): Promise<string | null> {
  return client.get<string>(customerIndexKey(customerId));
}

function planForStatus(status: string): Plan {
  return ACTIVE_STATUSES.has(status) ? "pro" : "free";
}

/**
 * Applies one Stripe webhook event to the entitlement store. Kept separate
 * from the webhook route so the mapping from event to stored state is
 * unit-testable without constructing a real Stripe signature.
 */
export async function applyStripeEvent(
  event: Stripe.Event,
  stripe: Stripe,
  client: KvClient = defaultClient(),
): Promise<void> {
  switch (event.type) {
    case "checkout.session.completed": {
      const session = event.data.object as Stripe.Checkout.Session;
      const email = session.client_reference_id ?? session.metadata?.email;
      const customerId = session.customer;
      const subscriptionId = session.subscription;
      if (!email || typeof customerId !== "string" || typeof subscriptionId !== "string") break;

      const subscription = await stripe.subscriptions.retrieve(subscriptionId);
      await setEntitlement(email, {
        plan: planForStatus(subscription.status),
        stripeCustomerId: customerId,
        stripeSubscriptionId: subscriptionId,
        status: subscription.status,
        priceId: subscription.items.data[0]?.price.id ?? "",
        updatedAt: new Date().toISOString(),
      }, client);
      break;
    }

    case "customer.subscription.updated":
    case "customer.subscription.deleted": {
      const subscription = event.data.object as Stripe.Subscription;
      const customerId = subscription.customer;
      if (typeof customerId !== "string") break;

      const email = await getEmailByCustomerId(customerId, client);
      if (!email) break;

      // A cancellation still needs the customer id preserved so the billing
      // portal and any later resubscribe keep working from the same record.
      await setEntitlement(email, {
        plan: event.type === "customer.subscription.deleted" ? "free" : planForStatus(subscription.status),
        stripeCustomerId: customerId,
        stripeSubscriptionId: subscription.id,
        status: event.type === "customer.subscription.deleted" ? "canceled" : subscription.status,
        priceId: subscription.items.data[0]?.price.id ?? "",
        updatedAt: new Date().toISOString(),
      }, client);
      break;
    }

    default:
      break;
  }
}
