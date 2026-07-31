import { NextResponse, type NextRequest } from "next/server";
import { getSessionCookie } from "better-auth/cookies";

const PROTECTED_PREFIXES = [
  "/dashboard",
  "/projects",
  "/tasks",
  "/files",
  "/settings",
  "/materials",
  "/furniture",
  "/vendors",
  "/quotations",
  "/portal",
  "/super-admin",
];

/**
 * Only ever redirects protected -> sign-in based on cookie *presence* (a
 * cheap check; the real, DB-backed validity check happens per-page via
 * requireSessionOrRedirect). We deliberately do NOT bounce /sign-in etc. away
 * just because a cookie is present: that cookie can be stale (session
 * expired, or revoked, or the DB was reset) while the page-level check
 * disagrees, which produces an infinite sign-in <-> dashboard redirect loop.
 * Letting a signed-in user see the sign-in form is a harmless papercut;
 * a redirect loop is not.
 */
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const sessionCookie = getSessionCookie(request);

  const isProtectedRoute = PROTECTED_PREFIXES.some((route) => pathname.startsWith(route));
  if (isProtectedRoute && !sessionCookie) {
    return NextResponse.redirect(new URL("/sign-in", request.url));
  }
  return NextResponse.next();
}

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/projects/:path*",
    "/tasks/:path*",
    "/files/:path*",
    "/settings/:path*",
    "/materials/:path*",
    "/furniture/:path*",
    "/vendors/:path*",
    "/quotations/:path*",
    "/portal/:path*",
    "/super-admin/:path*",
  ],
};
