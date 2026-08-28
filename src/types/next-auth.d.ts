import type { DefaultSession } from "next-auth";
import type { Plan } from "@/lib/plan";

declare module "next-auth" {
  interface Session {
    user: {
      /** Which modules this account can open. */
      plan: Plan;
    } & DefaultSession["user"];
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    plan?: Plan;
  }
}
