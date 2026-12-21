import { requireSameOrigin } from "@/lib/auth-input";
import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { getEntitlement } from "@/lib/entitlements";
import { getStripe, priceIdForTier, type PricingTierId } from "@/lib/stripe";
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

  let tier: unknown;
  try {
    ({ tier } = await request.json());
  } catch {
    return NextResponse.json({ error: "Send a JSON body with a tier." }, { status: 400 });
  }

  if (tier !== "annual" && tier !== "monthly") {
    return NextResponse.json({ error: "tier must be \"annual\" or \"monthly\"." }, { status: 400 });
  }

  const address = normalizeEmail(email);
  const entitlement = await getEntitlement(address);
  if (entitlement?.plan === "pro") {
    return NextResponse.json({ error: "This account is already on Pro." }, { status: 400 });
  }

  const origin = new URL(request.url).origin;
  const stripe = getStripe();
  const checkoutSession = await stripe.checkout.sessions.create({
    mode: "subscription",
    line_items: [{ price: priceIdForTier(tier as PricingTierId), quantity: 1 }],
    success_url: `${origin}/learn`,
    cancel_url: `${origin}/pricing`,
    client_reference_id: address,
    metadata: { email: address, tier },
    ...(entitlement?.stripeCustomerId
      ? { customer: entitlement.stripeCustomerId }
      : { customer_email: address }),
  });

  if (!checkoutSession.url) {
    return NextResponse.json({ error: "Could not start checkout." }, { status: 502 });
  }
  return NextResponse.json({ url: checkoutSession.url });
}
