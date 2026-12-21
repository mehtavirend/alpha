import assert from "node:assert/strict";
import test from "node:test";
import {
  emailDeliveryConfig,
  sendMagicLink,
} from "./magic-link";

test("development exposes a local verification link when email is unconfigured", () => {
  assert.deepEqual(
    emailDeliveryConfig({ nodeEnv: "development" }),
    { mode: "development" },
  );
});

test("production fails closed when either email setting is missing", () => {
  assert.throws(
    () =>
      emailDeliveryConfig({
        nodeEnv: "production",
        apiKey: "re_test",
      }),
    /RESEND_API_KEY and AUTH_EMAIL_FROM/,
  );
});

test("configured delivery requires a sender address", () => {
  assert.throws(
    () =>
      emailDeliveryConfig({
        nodeEnv: "development",
        apiKey: "re_test",
      }),
    /configured together/,
  );
});

test("configured delivery sends through Resend and returns its message id", async () => {
  const requests: Array<{ url: string; init?: RequestInit }> = [];
  const fetcher: typeof fetch = async (url, init) => {
    requests.push({ url: String(url), init });
    return new Response(JSON.stringify({ id: "email_123" }), {
      status: 200,
      headers: { "content-type": "application/json" },
    });
  };

  const result = await sendMagicLink(
    "candidate@example.com",
    "http://localhost:3000/verify?token=abc",
    {
      config: {
        mode: "resend",
        apiKey: "re_test",
        from: "Alpha <login@example.com>",
      },
      fetcher,
    },
  );

  assert.deepEqual(result, { sent: true, messageId: "email_123" });
  assert.equal(requests.length, 1);
  assert.equal(requests[0].url, "https://api.resend.com/emails");
  assert.equal(
    new Headers(requests[0].init?.headers).get("authorization"),
    "Bearer re_test",
  );
});

test("a nominally successful Resend response without an id is rejected", async () => {
  const fetcher: typeof fetch = async () =>
    new Response(JSON.stringify({}), {
      status: 200,
      headers: { "content-type": "application/json" },
    });

  await assert.rejects(
    sendMagicLink("candidate@example.com", "http://localhost:3000/verify?token=abc", {
      config: {
        mode: "resend",
        apiKey: "re_test",
        from: "Alpha <login@example.com>",
      },
      fetcher,
    }),
    /did not return a message id/,
  );
});

test("production with no delivery credentials fails closed", () => {
  assert.throws(() => emailDeliveryConfig({ nodeEnv: "production", apiKey: "", from: "" }), /required in production/);
});

test("provider rejection never falls back to a local link", async () => {
  await assert.rejects(sendMagicLink("candidate@example.com", "https://alpha.test/verify#token=secret", {
    config: { mode: "resend", apiKey: "test", from: "Alpha <login@example.com>" },
    fetcher: async () => new Response("private provider detail", { status: 403 }),
  }), error => error instanceof Error && error.message.includes("403") && !error.message.includes("private provider detail"));
});

test("recovery emails describe password reset with the correct expiry", async () => {
  let body = "";
  await sendMagicLink("candidate@example.com", "https://alpha.test/reset-password#token=secret", {
    purpose: "reset", config: { mode: "resend", apiKey: "test", from: "Alpha <login@example.com>" },
    fetcher: async (_url, init) => {
      body = String(init?.body);
      return new Response(JSON.stringify({ id: "test-message" }));
    },
  });
  const message = JSON.parse(body);
  assert.match(message.subject, /Reset/);
  assert.match(message.text, /30 minutes/);
  assert.match(message.html, /Reset your password/);
});
