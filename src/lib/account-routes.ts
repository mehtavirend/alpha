import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { auth } from "@/auth";
import { AccountFlow, InvalidCredentialError } from "./account-flow";
import { AuthInputError, readAuthBody, requireSameOrigin, safeCallback } from "./auth-input";
import { limitRequest } from "./auth-limits";
import { emailDeliveryConfig, isValidEmail, normalizeEmail, sendMagicLink } from "./magic-link";
import { hashPassword, validNewPassword, verifyPassword } from "./password";

const flow = new AccountFlow();
export const SETUP_COOKIE = process.env.NODE_ENV === "production" ? "__Host-alpha-setup" : "alpha-setup";
const cookieOptions = { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax" as const, path: "/" };
const json = (value: unknown, status = 200) => NextResponse.json(value, {
  status, headers: { "Cache-Control": "no-store", "Referrer-Policy": "no-referrer" },
});

type Action = "request-verification" | "verify" | "setup" | "request-reset" | "reset-password" | "password";

export function accountRoute(action: Action) {
  return async (request: Request) => {
    try {
      requireSameOrigin(request);
      const body = await readAuthBody(request);
      if (action === "request-verification" || action === "request-reset") {
        const email = typeof body.email === "string" ? normalizeEmail(body.email) : "";
        if (!isValidEmail(email)) throw new AuthInputError("Enter a valid email address.");
        await limitRequest(request, "email", email);
        const config = emailDeliveryConfig();
        if (process.env.NODE_ENV === "production" && !process.env.AUTH_URL?.startsWith("https://")) {
          throw new Error("Canonical HTTPS origin is missing.");
        }
        const account = await flow.account(email);
        const reset = action === "request-reset";
        if (reset ? !account?.passwordHash : Boolean(account?.passwordHash)) return json({ sent: true });
        const token = await flow.issue(reset ? "reset" : "signup", email, safeCallback(body.callbackUrl));
        const url = new URL(reset ? "/reset-password" : "/verify", process.env.AUTH_URL || request.url);
        // Fragments stay in the browser, outside HTTP access logs and referrers.
        url.hash = new URLSearchParams({ token }).toString();
        const result = await sendMagicLink(email, url.toString(), { config, purpose: reset ? "reset" : "signup" });
        return json(result.sent ? { sent: true } : { sent: false, devUrl: result.devUrl });
      }

      await limitRequest(request, action, undefined, action === "verify" ? 60 : 30);
      if (action === "verify") {
        if (typeof body.token !== "string") throw new InvalidCredentialError();
        const setup = await flow.exchange(body.token);
        const result = json({ ok: true });
        result.cookies.set(SETUP_COOKIE, setup, { ...cookieOptions, maxAge: 600 });
        return result;
      }

      if (!validNewPassword(body.password)) throw new AuthInputError("Use 15 to 128 characters for your password.");
      if (body.password !== body.confirmPassword) throw new AuthInputError("Passwords do not match.");

      if (action === "setup") {
        const credential = (await cookies()).get(SETUP_COOKIE)?.value ?? "";
        // Validate first, before spending resources hashing.
        await flow.setup(credential);
        const result = await flow.complete(credential, await hashPassword(body.password));
        const response = json(result);
        response.cookies.set(SETUP_COOKIE, "", { ...cookieOptions, maxAge: 0 });
        return response;
      }
      if (action === "reset-password") {
        if (typeof body.token !== "string" || !/^[A-Za-z0-9_-]{43}$/.test(body.token)) throw new InvalidCredentialError();
        await flow.reset(body.token, await hashPassword(body.password));
        return json({ ok: true });
      }

      const session = await auth();
      if (!session?.user?.email) throw new AuthInputError("Sign in is required.", 401);
      const account = await flow.account(session.user.email);
      if (!account || account.sessionVersion !== session.user.sessionVersion) throw new AuthInputError("Sign in again.", 401);
      if (account.passwordHash) {
        if (typeof body.currentPassword !== "string" || !await verifyPassword(body.currentPassword, account.passwordHash)) {
          throw new AuthInputError("Current password is incorrect.", 400);
        }
      } else if (session.user.authMethod !== "google" || Date.now() - session.user.authenticatedAt > 5 * 60 * 1000) {
        throw new AuthInputError("Sign in with Google again before adding a password.", 401);
      }
      if (!await flow.changePassword(account, await hashPassword(body.password))) {
        throw new AuthInputError("Account changed. Sign in again and retry.", 409);
      }
      return json({ ok: true, signInRequired: true });
    } catch (error) {
      if (error instanceof AuthInputError) return json({ error: error.message }, error.status);
      if (error instanceof InvalidCredentialError) return json({ error: error.message }, 400);
      // Log only classification, never request bodies, tokens, or provider responses.
      console.error("[auth] Account operation unavailable", { action, type: error instanceof Error ? error.name : "unknown" });
      return json({ error: "Account service is unavailable. Please try again shortly." }, 503);
    }
  };
}

export async function setupStatus() {
  try {
    return json(await flow.setup((await cookies()).get(SETUP_COOKIE)?.value ?? ""));
  } catch (error) {
    if (error instanceof InvalidCredentialError) return json({ error: error.message }, 401);
    return json({ error: "Account service is unavailable. Please try again shortly." }, 503);
  }
}
