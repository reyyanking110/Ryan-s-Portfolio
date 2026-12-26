import { NextResponse, type NextRequest } from "next/server";
import { updateSession } from "@/lib/supabase/proxy";

/** Routes that require a signed-in user (role checks happen server-side). */
const PROTECTED_PREFIXES = ["/dashboard", "/profile", "/settings", "/admin"];
const AUTH_ROUTES = ["/login", "/signup"];

function isProtectedPath(pathname: string) {
  return PROTECTED_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  );
}

/**
 * Next 16 proxy (formerly middleware): refreshes the Supabase session and
 * guards protected routes before rendering. Signed-out visitors hitting a
 * protected route are sent to /login with a `next` return path.
 *
 * NOTE: paths excluded by the matcher below (static assets, images,
 * /api/health) skip this proxy — every Server Action / Route Handler must
 * re-check auth itself (see src/lib/auth.ts).
 */
export async function proxy(request: NextRequest) {
  const { supabaseResponse, user } = await updateSession(request);
  const { pathname } = request.nextUrl;

  if (!user && isProtectedPath(pathname)) {
    const url = request.nextUrl.clone();
    url.pathname = "/login";
    url.search = "";
    url.searchParams.set("next", pathname);
    return NextResponse.redirect(url);
  }

  if (user && AUTH_ROUTES.includes(pathname)) {
    const url = request.nextUrl.clone();
    url.pathname = "/dashboard";
    url.search = "";
    return NextResponse.redirect(url);
  }

  return supabaseResponse;
}

export const config = {
  matcher: [
    /*
     * Exclude static assets, images, the service worker, manifest and
     * metadata files so auth/session work never blocks them:
     */
    "/((?!_next/static|_next/image|favicon.ico|sw.js|api/health|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico|webmanifest|txt|xml)$).*)",
  ],
};
