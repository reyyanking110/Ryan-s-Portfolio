import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/server";

/**
 * Lightweight health check: verifies the app can reach Supabase.
 * Excluded from the session proxy (see src/proxy.ts matcher).
 */
export async function GET() {
  const timestamp = new Date().toISOString();
  try {
    const supabase = createAdminClient();
    const { error } = await supabase.from("projects").select("id").limit(1);
    if (error) throw error;
    return NextResponse.json({ status: "ok", db: "ok", timestamp });
  } catch (error) {
    console.error("Health check failed:", error);
    return NextResponse.json({ status: "error", db: "unavailable", timestamp }, { status: 503 });
  }
}
