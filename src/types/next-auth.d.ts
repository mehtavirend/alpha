import type { DefaultSession } from "next-auth";
import type { Plan } from "@/lib/plan";

declare module "next-auth" {
  interface User { sessionVersion?: number; }
  interface Session {
    user: {
      /** Which modules this account can open. */
      plan: Plan;
      /** Whether this account has set a password (src/lib/accounts.ts). */
      hasPassword: boolean;
      authMethod: "password" | "google";
      sessionVersion: number;
      authenticatedAt: number;
    } & DefaultSession["user"];
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    plan?: Plan;
    hasPassword?: boolean;
    authMethod?: "password" | "google";
    sessionVersion?: number;
    authenticatedAt?: number;
  }
}
