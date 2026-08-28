import NextAuth from "next-auth";
import Google from "next-auth/providers/google";
import Credentials from "next-auth/providers/credentials";
import { readMagicToken } from "@/lib/magic-link";
import type { Plan } from "@/lib/plan";

/**
 * Which accounts are on Pro.
 *
 * There is no billing integration yet, so entitlement comes from an allowlist
 * of addresses rather than from a payments webhook. When checkout is wired up,
 * this is the single function that has to change.
 */
function planFor(email: string | null | undefined): Plan {
  if (!email) return "free";
  const allow = (process.env.PRO_EMAILS ?? "")
    .split(",")
    .map((entry) => entry.trim().toLowerCase())
    .filter(Boolean);
  return allow.includes(email.toLowerCase()) ? "pro" : "free";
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
  ],
  callbacks: {
    jwt: ({ token, user }) => {
      if (user?.email) token.email = user.email;
      token.plan = planFor(token.email);
      return token;
    },
    session: ({ session, token }) => {
      if (session.user && token.email) session.user.email = token.email;
      if (session.user) session.user.plan = (token.plan as Plan) ?? "free";
      return session;
    },
  },
});
