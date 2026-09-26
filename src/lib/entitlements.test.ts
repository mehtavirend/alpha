import assert from "node:assert/strict";
import test from "node:test";
import type Stripe from "stripe";
import { applyStripeEvent, getEmailByCustomerId, getEntitlement } from "./entitlements";

function fakeClient() {
  const store = new Map<string, unknown>();
  return {
    async get<T>(key: string): Promise<T | null> {
      return store.has(key) ? (store.get(key) as T) : null;
    },
    async set(key: string, value: unknown): Promise<void> {
      store.set(key, value);
    },
  };
}

function fakeStripe(subscription: Partial<Stripe.Subscription>): Stripe {
  return {
    subscriptions: {
      retrieve: async () => subscription as Stripe.Subscription,
    },
  } as unknown as Stripe;
}

function stripeEvent(type: string, object: unknown): Stripe.Event {
  return { type, data: { object } } as unknown as Stripe.Event;
}

test("checkout.session.completed grants pro and indexes the customer id", async () => {
  const client = fakeClient();
  const stripe = fakeStripe({
    id: "sub_1",
    status: "active",
    items: { data: [{ price: { id: "price_annual" } }] } as never,
  });

  await applyStripeEvent(
    stripeEvent("checkout.session.completed", {
      client_reference_id: "candidate@example.com",
      customer: "cus_1",
      subscription: "sub_1",
    }),
    stripe,
    client,
  );

  const entitlement = await getEntitlement("candidate@example.com", client);
  assert.equal(entitlement?.plan, "pro");
  assert.equal(entitlement?.stripeCustomerId, "cus_1");
  assert.equal(await getEmailByCustomerId("cus_1", client), "candidate@example.com");
});

test("customer.subscription.updated with a lapsed status downgrades to free", async () => {
  const client = fakeClient();
  const stripe = fakeStripe({
    id: "sub_2",
    status: "active",
    items: { data: [{ price: { id: "price_monthly" } }] } as never,
  });

  await applyStripeEvent(
    stripeEvent("checkout.session.completed", {
      client_reference_id: "student@example.com",
      customer: "cus_2",
      subscription: "sub_2",
    }),
    stripe,
    client,
  );

  await applyStripeEvent(
    stripeEvent("customer.subscription.updated", {
      id: "sub_2",
      customer: "cus_2",
      status: "past_due",
      items: { data: [{ price: { id: "price_monthly" } }] },
    }),
    stripe,
    client,
  );

  const entitlement = await getEntitlement("student@example.com", client);
  assert.equal(entitlement?.plan, "free");
  assert.equal(entitlement?.status, "past_due");
  assert.equal(entitlement?.stripeCustomerId, "cus_2");
});

test("customer.subscription.deleted downgrades to free but preserves the ids", async () => {
  const client = fakeClient();
  const stripe = fakeStripe({
    id: "sub_3",
    status: "active",
    items: { data: [{ price: { id: "price_annual" } }] } as never,
  });

  await applyStripeEvent(
    stripeEvent("checkout.session.completed", {
      client_reference_id: "grad@example.com",
      customer: "cus_3",
      subscription: "sub_3",
    }),
    stripe,
    client,
  );

  await applyStripeEvent(
    stripeEvent("customer.subscription.deleted", {
      id: "sub_3",
      customer: "cus_3",
      status: "canceled",
      items: { data: [{ price: { id: "price_annual" } }] },
    }),
    stripe,
    client,
  );

  const entitlement = await getEntitlement("grad@example.com", client);
  assert.equal(entitlement?.plan, "free");
  assert.equal(entitlement?.status, "canceled");
  assert.equal(entitlement?.stripeCustomerId, "cus_3");
  assert.equal(entitlement?.stripeSubscriptionId, "sub_3");
});
