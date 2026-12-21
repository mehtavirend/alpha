import { AccountFlow } from "./account-flow";
import { AuthInputError } from "./auth-input";

export async function limitRequest(request: Request, action: string, email?: string, ipMax = 30, emailMax = 5) {
  // Vercel overwrites this header. Outside Vercel use a shared bucket, not a spoofable IP.
  const ip = process.env.VERCEL === "1"
    ? request.headers.get("x-vercel-forwarded-for")?.split(",")[0].trim() || "unknown"
    : "local";
  const flow = new AccountFlow();
  const checks = [flow.limit(`${action}:ip:${ip}`, ipMax, 900)];
  if (email) checks.push(flow.limit(`${action}:email:${email}`, emailMax, 900));
  if ((await Promise.all(checks)).some(allowed => !allowed)) {
    throw new AuthInputError("Too many attempts. Try again in fifteen minutes.", 429);
  }
}
