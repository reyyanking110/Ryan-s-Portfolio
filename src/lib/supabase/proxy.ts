import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import type { Database } from "./database.types";

/**
 * Refreshes the Supabase auth session for the incoming request (Next 16
 * proxy convention). Returns the response carrying any refreshed cookies
 * plus the current user (null when signed out). Must call
 * supabase.auth.getUser() — never trust getSession() in server code.
 */
export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({ request });

  const supabase = createServerClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
          supabaseResponse = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options),
          );
        },
      },
    },
  );

  // Fast path for signed-out visitors (the overwhelming majority): with
  // no Supabase auth cookie there is no session to validate, so skip
  // the Auth API network call entirely. Anonymous page loads then
  // never wait on Supabase before the proxy can pass them through.
  const hasAuthCookie = request.cookies
    .getAll()
    .some((cookie) => cookie.name.includes("-auth-token"));
  const user = hasAuthCookie ? (await supabase.auth.getUser()).data.user : null;

  return { supabase, supabaseResponse, user };
}
