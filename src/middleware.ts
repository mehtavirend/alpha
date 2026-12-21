import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

/**
 * Gate the practice app behind sign-in.
 *
 * This checks only for the presence of a session cookie. The cookie's contents
 * are verified by Auth.js on every server request that actually reads the
 * session. Keeping the middleware cheap means it can run on the edge without
 * dragging the whole auth config into that bundle.
 */
const SESSION_COOKIES = [
  "authjs.session-token",
  "__Secure-authjs.session-token",
];

export function middleware(request: NextRequest) {
  const signedIn = SESSION_COOKIES.some((name) => request.cookies.has(name));
  if (signedIn) return NextResponse.next();

  const url = new URL("/signin", request.url);
  url.searchParams.set("callbackUrl", request.nextUrl.pathname + request.nextUrl.search);
  return NextResponse.redirect(url);
}

export const config = {
  matcher: [
    "/learn/:path*",
    "/practice/:path*",
    "/progress/:path*",
    "/session/:path*",
    "/settings/:path*",
  ],
};
