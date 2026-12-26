import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import type { Tables } from "@/lib/supabase/database.types";

export type Profile = Tables<"profiles">;

/**
 * Current signed-in user + profile row, or nulls when signed out.
 * Uses getUser() (validates the JWT with Supabase) — never getSession().
 */
export async function getCurrentProfile() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return { user: null, profile: null };

  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .maybeSingle();

  return { user, profile };
}

/** For protected layouts/actions: returns the profile or redirects to /login. */
export async function requireAuth(nextPath?: string) {
  const { user, profile } = await getCurrentProfile();
  if (!user) {
    redirect(nextPath ? `/login?next=${encodeURIComponent(nextPath)}` : "/login");
  }
  return { user, profile };
}

/** For admin layouts/actions: signed-out → /login, non-admin → /dashboard. */
export async function requireAdmin(nextPath?: string) {
  const { user, profile } = await getCurrentProfile();
  if (!user) {
    redirect(nextPath ? `/login?next=${encodeURIComponent(nextPath)}` : "/login");
  }
  if (profile?.role !== "admin") {
    redirect("/dashboard");
  }
  return { user, profile };
}
