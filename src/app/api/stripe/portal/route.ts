import { requireSameOrigin } from "@/lib/auth-input";
import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { getEntitlement } from "@/lib/entitlements";
import { getStripe } from "@/lib/stripe";
import { normalizeEmail } from "@/lib/magic-link";

export async function POST(request: Request) {
  try { requireSameOrigin(request); } catch {
    return NextResponse.json({ error: "Request origin is not allowed." }, { status: 403 });
  }
  const session = await auth();
  const email = session?.user?.email;
  if (!email) {
    return NextResponse.json({ error: "Sign in is required." }, { status: 401 });
  }

  const entitlement = await getEntitlement(normalizeEmail(email));
  if (!entitlement?.stripeCustomerId) {
    return NextResponse.json({ error: "No billing account on this email yet." }, { status: 400 });
  }

  const origin = new URL(request.url).origin;
  const portalSession = await getStripe().billingPortal.sessions.create({
    customer: entitlement.stripeCustomerId,
    return_url: `${origin}/settings`,
  });

  return NextResponse.json({ url: portalSession.url });
}
