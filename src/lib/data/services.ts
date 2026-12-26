import { createClient, createPublicClient } from "@/lib/supabase/server";
import type { Tables, TablesInsert, TablesUpdate } from "@/lib/supabase/database.types";

export type Service = Tables<"services">;
export type ServiceInsert = TablesInsert<"services">;
export type ServiceUpdate = TablesUpdate<"services">;

/** Seed fallback used only when the database is unreachable (see projects.ts). */
const FALLBACK_TIMESTAMP = "2026-01-01T00:00:00.000Z";

const FALLBACK_SERVICES: Service[] = [
  {
    id: "seed-web-development",
    name: "Web development",
    description: "Responsive websites, landing pages and interactive web apps.",
    sort_order: 0,
    active: true,
    created_at: FALLBACK_TIMESTAMP,
    updated_at: FALLBACK_TIMESTAMP,
  },
  {
    id: "seed-graphic-ui-design",
    name: "Graphic & UI design",
    description:
      "Logos, branding, business cards, thumbnails, social media graphics and clean digital interfaces.",
    sort_order: 1,
    active: true,
    created_at: FALLBACK_TIMESTAMP,
    updated_at: FALLBACK_TIMESTAMP,
  },
  {
    id: "seed-ai-automation",
    name: "AI & automation",
    description:
      "Practical tools and integrations that simplify content and repetitive digital tasks.",
    sort_order: 2,
    active: true,
    created_at: FALLBACK_TIMESTAMP,
    updated_at: FALLBACK_TIMESTAMP,
  },
];

export async function getActiveServices(): Promise<Service[]> {
  const supabase = createPublicClient();
  const { data, error } = await supabase
    .from("services")
    .select("*")
    .eq("active", true)
    .order("sort_order", { ascending: true });
  if (error) {
    console.error("getActiveServices failed:", error.message);
    return FALLBACK_SERVICES;
  }
  return data ?? [];
}

/** All services including inactive — admin only (RLS enforced). */
export async function getAllServices(): Promise<Service[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("services")
    .select("*")
    .order("sort_order", { ascending: true });
  if (error) throw new Error(error.message);
  return data ?? [];
}

export async function createService(input: ServiceInsert): Promise<Service> {
  const supabase = await createClient();
  const { data, error } = await supabase.from("services").insert(input).select().single();
  if (error) throw new Error(error.message);
  return data;
}

export async function updateService(id: string, input: ServiceUpdate): Promise<Service> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("services")
    .update(input)
    .eq("id", id)
    .select()
    .single();
  if (error) throw new Error(error.message);
  return data;
}

export async function getServiceById(id: string): Promise<Service | null> {
  const supabase = await createClient();
  const { data, error } = await supabase.from("services").select("*").eq("id", id).maybeSingle();
  if (error) throw new Error(error.message);
  return data;
}

export async function deleteService(id: string): Promise<void> {
  const supabase = await createClient();
  const { error } = await supabase.from("services").delete().eq("id", id);
  if (error) throw new Error(error.message);
}
