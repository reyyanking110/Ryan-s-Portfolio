import { createServerClient } from "@supabase/ssr";
import { createClient as createSupabaseClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";
import type { Database } from "./database.types";

/**
 * Supabase client for Server Components, Server Actions and Route Handlers.
 * Reads/writes the auth session cookies (the setAll failure in pure Server
 * Components is expected — src/lib/supabase/proxy.ts refreshes the session).
 */
export async function createClient() {
  const cookieStore = await cookies();

  return createServerClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) => {
              cookieStore.set(name, value, options);
            });
          } catch {
            // Called from a Server Component — safe to ignore here because
            // proxy.ts runs on every request and refreshes the session.
          }
        },
      },
    },
  );
}

/**
 * Cookieless anon client for PUBLIC reads (homepage, project pages).
 * Uses the publishable key (RLS enforces visibility) and deliberately
 * avoids cookies(), so public pages contain no dynamic APIs and can be
 * fully static/ISR: their HTML arrives complete with no JS-streamed
 * Suspense holes, rendering correctly even when JavaScript is slow,
 * blocked, or unsupported. The 5s fetch timeout guarantees the seed
 * fallback engages instead of hanging when Supabase is unreachable.
 */
export function createPublicClient() {
  return createSupabaseClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      auth: { autoRefreshToken: false, persistSession: false },
      global: {
        fetch: (input, init) => fetch(input, { ...init, signal: AbortSignal.timeout(5000) }),
      },
    },
  );
}

/**
 * Service-role client. Bypasses RLS — server-only, never import into
 * Client Components. Used for trusted system operations (health checks).
 */
export function createAdminClient() {
  return createSupabaseClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SECRET_KEY!,
    {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    },
  );
}
