import { accountRoute, setupStatus } from "@/lib/account-routes";

export const runtime = "nodejs";
export const POST = accountRoute("setup");
export const GET = setupStatus;
