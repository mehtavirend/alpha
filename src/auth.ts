import NextAuth from "next-auth";
import Google from "next-auth/providers/google";
import Credentials from "next-auth/providers/credentials";
import { normalizeEmail, readMagicToken } from "@/lib/magic-link";
import { getEntitlement } from "@/lib/entitlements";
import { getAccount } from "@/lib/accounts";
import { verifyPassword } from "@/lib/password";
import { RedisNotConfiguredError } from "@/lib/redis";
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
 * below), so a KV outage must not lock accounts out of sign-in entirely: it
 * falls back to the allowlist instead of throwing.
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

/**
 * Whether this account has opted into a password. A password is set from
 * Settings, after the account has already signed in once via the magic link
 * or Google, so this is purely additive to that flow, not a replacement.
 */
async function hasPassword(email: string | null | undefined): Promise<boolean> {
  if (!email) return false;
  try {
    const account = await getAccount(email);
    return Boolean(account?.passwordHash);
  } catch (error) {
    if (!(error instanceof RedisNotConfiguredError)) {
      console.error("[auth] Could not read account:", error);
    }
    return false;
  }
}

/** Google is only offered when the app has been given credentials for it. */
export const googleEnabled = Boolean(
  process.env.AUTH_GOOGLE_ID && process.env.AUTH_GOOGLE_SECRET,
);

export const { handlers, auth, signIn, signOut } = NextAuth({
  // No database: sessions are JWTs in a cookie, and email sign-in is a signed
  // link rather than a stored token. See src/lib/magic-link.ts.
  session: { strategy: "jwt" },
  pages: { signIn: "/signin", error: "/signin" },
  trustHost: true,
  providers: [
    ...(googleEnabled
      ? [
          Google({
            clientId: process.env.AUTH_GOOGLE_ID,
            clientSecret: process.env.AUTH_GOOGLE_SECRET,
            allowDangerousEmailAccountLinking: true,
          }),
        ]
      : []),
    Credentials({
      id: "magic",
      name: "Email link",
      credentials: { token: { type: "text" } },
      /**
       * The "credential" here is the signed token from the confirmation email,
       * not a password. Possession of a valid, unexpired token signed with
       * AUTH_SECRET is the proof that the address was reachable.
       */
      authorize: async (credentials) => {
        const token = credentials?.token;
        if (typeof token !== "string" || token.length === 0) return null;

        const email = await readMagicToken(token);
        if (!email) return null;

        return { id: email, email, name: email.split("@")[0] };
      },
    }),
    Credentials({
      id: "password",
      name: "Password",
      credentials: { email: { type: "text" }, password: { type: "password" } },
      /**
       * Opt-in alternative to the email link, set from Settings after a
       * first sign-in. Every failure (no such account, no password set yet,
       * wrong password) returns null identically, so this can't be used to
       * probe which addresses have signed up or set a password.
       */
      authorize: async (credentials) => {
        const rawEmail = credentials?.email;
        const password = credentials?.password;
        if (typeof rawEmail !== "string" || typeof password !== "string" || !password) {
          return null;
        }

        const email = normalizeEmail(rawEmail);
        const account = await getAccount(email);
        if (!account) return null;

        const valid = await verifyPassword(password, account.passwordHash);
        if (!valid) return null;

        return { id: email, email, name: email.split("@")[0] };
      },
    }),
  ],
  callbacks: {
    jwt: async ({ token, user }) => {
      if (user?.email) token.email = user.email;
      if (user?.name) token.name = user.name;
      if (user?.image) token.picture = user.image;
      // Run concurrently: both are independent Redis reads, and this callback
      // runs on every session read, not just sign-in, so stacking them
      // sequentially would double the latency of every page load.
      [token.plan, token.hasPassword] = await Promise.all([
        planFor(token.email),
        hasPassword(token.email),
      ]);
      return token;
    },
    session: ({ session, token }) => {
      if (session.user && token.email) session.user.email = token.email;
      if (session.user && token.name) session.user.name = token.name;
      if (session.user && token.picture) session.user.image = token.picture as string;
      if (session.user) session.user.plan = (token.plan as Plan) ?? "free";
      if (session.user) session.user.hasPassword = Boolean(token.hasPassword);
      return session;
    },
  },
});
