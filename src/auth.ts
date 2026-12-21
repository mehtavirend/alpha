import NextAuth from "next-auth";
import Google from "next-auth/providers/google";
import Credentials from "next-auth/providers/credentials";
import { normalizeEmail, isValidEmail } from "@/lib/magic-link";
import { getEntitlement } from "@/lib/entitlements";
import { AccountFlow } from "@/lib/account-flow";
import { verifyPassword, DUMMY_PASSWORD_HASH } from "@/lib/password";
import { RedisNotConfiguredError } from "@/lib/redis";
import { limitRequest } from "@/lib/auth-limits";
import { requireSameOrigin, safeCallback } from "@/lib/auth-input";
import type { Plan } from "@/lib/plan";

/**
 * Which accounts are on Pro.
 *
 * The Stripe webhook (src/app/api/stripe/webhook/route.ts) is the primary
 * source of truth, recorded in Redis by src/lib/entitlements.ts. PRO_EMAILS
 * remains a manual-override allowlist on top of that: it can only grant pro,
 * never revoke a subscription the webhook already recorded, so it stays
 * useful for comps/team accounts without a real subscription behind them.
 *
 * This runs on effectively every session refresh (see the jwt callback
 * below). Entitlement lookup falls back to the allowlist; identity/session
 * validation separately requires a reachable account store.
 */
async function planFor(email: string | null | undefined): Promise<Plan> {
  if (!email) return "free";

  try {
    const entitlement = await getEntitlement(email);
    if (entitlement?.plan === "pro") return "pro";
  } catch (error) {
    // Not configured yet is an expected state before Redis is provisioned,
    // not a failure worth flagging in the dev overlay on every page load.
    if (!(error instanceof RedisNotConfiguredError)) {
      console.error("[auth] Could not read entitlement:", error);
    }
  }

  const allow = (process.env.PRO_EMAILS ?? "")
    .split(",")
    .map((entry) => entry.trim().toLowerCase())
    .filter(Boolean);
  return allow.includes(email.toLowerCase()) ? "pro" : "free";
}


const flow = new AccountFlow();
export const googleEnabled = Boolean(process.env.AUTH_GOOGLE_ID && process.env.AUTH_GOOGLE_SECRET);

export const { handlers, auth, signIn, signOut } = NextAuth({
  session: { strategy: "jwt", maxAge: 60 * 60 * 24 * 30 },
  pages: { signIn: "/signin", error: "/signin" },
  trustHost: true,
  logger: {
    error: error => {
      const type = "type" in error && typeof error.type === "string" ? error.type : error.name;
      if (type !== "CredentialsSignin") console.error("[auth] Session operation failed", { type });
    },
  },
  providers: [
    ...(googleEnabled ? [Google({ clientId: process.env.AUTH_GOOGLE_ID, clientSecret: process.env.AUTH_GOOGLE_SECRET })] : []),
    Credentials({
      id: "setup",
      name: "Account setup",
      credentials: { token: { type: "text" } },
      authorize: async (credentials, request) => {
        requireSameOrigin(request);
        if (typeof credentials.token !== "string") return null;
        await limitRequest(request, "completion", undefined, 30);
        const account = await flow.consumeLogin(credentials.token);
        if (!account) return null;
        return { id: account.email, email: account.email, name: account.email.split("@")[0], sessionVersion: account.sessionVersion };
      },
    }),
    Credentials({
      id: "password",
      name: "Password",
      credentials: { email: { type: "email" }, password: { type: "password" } },
      authorize: async (credentials, request) => {
        requireSameOrigin(request);
        if (typeof credentials.email !== "string" || typeof credentials.password !== "string") return null;
        const email = normalizeEmail(credentials.email);
        const password = credentials.password;
        if (!isValidEmail(email) || !password) return null;
        await limitRequest(request, "password", email, 50, 10);
        const account = await flow.account(email);
        const valid = await verifyPassword(password, account?.passwordHash || DUMMY_PASSWORD_HASH);
        if (!valid || !account?.passwordHash) return null;
        const migrated = await flow.migrate(email);
        // A concurrent password reset must not turn an old password into a new session.
        if (!migrated || migrated.passwordHash !== account.passwordHash) return null;
        return { id: email, email, name: email.split("@")[0], sessionVersion: migrated.sessionVersion };
      },
    }),
  ],
  callbacks: {
    signIn: async ({ user, account, profile }) => {
      if (account?.provider !== "google") return true;
      if (!user.email || profile?.email_verified !== true || profile.email !== user.email || !account.providerAccountId) return false;
      const record = await flow.google(user.email, account.providerAccountId);
      user.email = record.email;
      user.sessionVersion = record.sessionVersion;
      return true;
    },
    jwt: async ({ token, user, account }) => {
      if (user) {
        token.email = user.email ? normalizeEmail(user.email) : undefined;
        token.name = user.name;
        token.picture = user.image;
        token.sessionVersion = user.sessionVersion;
        token.authMethod = account?.provider === "google" ? "google" : "password";
        token.authenticatedAt = Date.now();
      }
      // Pre-migration JWTs cannot acquire new claims merely by being refreshed.
      if (!token.email || !token.sessionVersion || !token.authMethod) return null;
      const record = await flow.account(token.email);
      if (!record?.emailVerifiedAt || record.sessionVersion !== token.sessionVersion || !(record.passwordHash || record.googleId)) return null;
      token.hasPassword = Boolean(record.passwordHash);
      token.plan = await planFor(token.email);
      return token;
    },
    session: ({ session, token }) => {
      if (session.user) {
        session.user.email = token.email!;
        session.user.plan = (token.plan as Plan) ?? "free";
        session.user.hasPassword = Boolean(token.hasPassword);
        session.user.authMethod = token.authMethod as "google" | "password";
        session.user.sessionVersion = token.sessionVersion as number;
        session.user.authenticatedAt = token.authenticatedAt as number;
      }
      return session;
    },
    redirect: ({ url, baseUrl }) => {
      const path = url.startsWith(baseUrl + "/") ? url.slice(baseUrl.length) : url;
      return new URL(safeCallback(path), baseUrl).toString();
    },
  },
});
