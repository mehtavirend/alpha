import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { setAccount } from "@/lib/accounts";
import { hashPassword } from "@/lib/password";
import { normalizeEmail } from "@/lib/magic-link";
import { RedisNotConfiguredError } from "@/lib/redis";

const MIN_LENGTH = 8;

/**
 * Sets or replaces the password on the signed-in account. Reachable only
 * with a live session, which is already proof of inbox ownership (magic
 * link) or a Google sign-in, so this does not ask for the current password.
 */
export async function POST(request: Request) {
  const session = await auth();
  const email = session?.user?.email;
  if (!email) {
    return NextResponse.json({ error: "Sign in is required." }, { status: 401 });
  }

  let password: unknown;
  try {
    ({ password } = await request.json());
  } catch {
    return NextResponse.json({ error: "Send a JSON body with a password." }, { status: 400 });
  }

  if (typeof password !== "string" || password.length < MIN_LENGTH) {
    return NextResponse.json(
      { error: `Password must be at least ${MIN_LENGTH} characters.` },
      { status: 400 },
    );
  }

  const address = normalizeEmail(email);
  try {
    await setAccount(address, {
      email: address,
      passwordHash: await hashPassword(password),
      updatedAt: new Date().toISOString(),
    });
  } catch (error) {
    // Not the user's fault - the storage backend isn't reachable (e.g. not
    // provisioned yet). Distinguish this from a validation error so the
    // caller can decide not to block someone's sign-in on it.
    if (!(error instanceof RedisNotConfiguredError)) {
      console.error("[auth] Could not save password:", error);
    }
    return NextResponse.json(
      { error: "Could not save your password right now.", code: "storage_unavailable" },
      { status: 503 },
    );
  }

  return NextResponse.json({ ok: true });
}
