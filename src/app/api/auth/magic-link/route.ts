import { NextResponse } from "next/server";
import {
  createMagicToken,
  isValidEmail,
  normalizeEmail,
  sendMagicLink,
} from "@/lib/magic-link";

/**
 * Issue a confirmation email.
 *
 * The response never reveals whether an address is already registered. There
 * is no account list to leak, and keeping the reply uniform means this endpoint
 * cannot be used to probe for members.
 */
export async function POST(request: Request) {
  let email: unknown;
  try {
    ({ email } = await request.json());
  } catch {
    return NextResponse.json({ error: "Send a JSON body with an email." }, { status: 400 });
  }

  if (typeof email !== "string" || !isValidEmail(email)) {
    return NextResponse.json(
      { error: "Enter an email address in the form name@domain.com." },
      { status: 400 },
    );
  }

  const address = normalizeEmail(email);

  if (!process.env.AUTH_SECRET) {
    return NextResponse.json(
      { error: "Sign-in is not configured on this server yet." },
      { status: 500 },
    );
  }

  try {
    const token = await createMagicToken(address);
    const url = new URL("/verify", process.env.AUTH_URL || request.url);
    url.searchParams.set("token", token);

    const result = await sendMagicLink(address, url.toString());
    return NextResponse.json(
      result.sent ? { sent: true } : { sent: false, devUrl: result.devUrl },
    );
  } catch (error) {
    // Any throw here is a real failure, either RESEND_API_KEY/AUTH_EMAIL_FROM
    // configured asymmetrically or Resend rejecting the send, not the
    // unconfigured-dev state (that path returns { sent: false, devUrl }
    // without throwing). Surface it as a real error in every environment
    // rather than quietly falling back to the dev link, which would mask a
    // broken production-like config until it's actually deployed.
    console.error("[auth] Could not send sign-in link:", error);
    return NextResponse.json(
      { error: "Could not send the email. Try again in a moment." },
      { status: 502 },
    );
  }
}
