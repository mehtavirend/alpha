import { NextResponse } from "next/server";

/** Old links cannot bypass required password setup. */
export async function POST() {
  return NextResponse.json({ error: "Use Create account or Forgot password to request a new link." }, { status: 410 });
}
