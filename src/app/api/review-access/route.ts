import { requireSameOrigin } from "@/lib/auth-input";
import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { REVIEW_ACCESS_COOKIE, reviewAccessEnabled } from "@/lib/review-access";

export async function POST(request: Request) {
  try { requireSameOrigin(request); } catch {
    return NextResponse.json({ error: "Request origin is not allowed." }, { status: 403 });
  }
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Sign in is required." }, { status: 401 });
  }

  if (!reviewAccessEnabled(process.env.NODE_ENV, process.env.ENABLE_REVIEW_ACCESS)) {
    return NextResponse.json({ error: "Review access is disabled." }, { status: 404 });
  }

  const response = NextResponse.redirect(new URL("/learn", request.url), 303);
  response.cookies.set(REVIEW_ACCESS_COOKIE, "1", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  });
  return response;
}
