import { createClient } from "@/lib/supabase/server";
import type { Database, Tables, TablesInsert } from "@/lib/supabase/database.types";

export type Inquiry = Tables<"inquiries">;
export type InquiryInsert = TablesInsert<"inquiries">;
export type StatusHistory = Tables<"inquiry_status_history">;
export type InquiryNote = Tables<"inquiry_notes">;
export type InquiryStatus = Database["public"]["Enums"]["inquiry_status"];

/**
 * Create an inquiry. Guest submissions pass user_id=null with name+email;
 * signed-in users pass their id. RLS + DB check enforce the rules; the
 * status is always forced to 'new' by policy.
 *
 * IMPORTANT: no `.select()` (RETURNING) on the insert. Guests use the
 * anon role, which intentionally has no SELECT policy on inquiries —
 * PostgreSQL requires returned rows to pass SELECT policies too, so
 * INSERT...RETURNING fails with 42501 for every guest submission
 * (verified live against the database). The id is generated here so
 * the caller still receives it without reading the row back.
 */
export async function createInquiry(input: InquiryInsert): Promise<{ id: string }> {
  const supabase = await createClient();
  const id = crypto.randomUUID();
  const { error } = await supabase.from("inquiries").insert({ ...input, id, status: "new" });
  if (error) throw new Error(error.message);
  return { id };
}

/** The signed-in client's own inquiries, newest first. */
export async function getMyInquiries(userId: string): Promise<Inquiry[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("inquiries")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: false });
  if (error) throw new Error(error.message);
  return data ?? [];
}

export async function getInquiryById(id: string): Promise<Inquiry | null> {
  const supabase = await createClient();
  const { data, error } = await supabase.from("inquiries").select("*").eq("id", id).maybeSingle();
  if (error) throw new Error(error.message);
  return data;
}

/** Admin inbox list, newest first, optionally filtered by status. */
export async function getAllInquiries(status?: InquiryStatus | "all"): Promise<Inquiry[]> {
  const supabase = await createClient();
  let query = supabase.from("inquiries").select("*").order("created_at", { ascending: false });
  if (status && status !== "all") {
    query = query.eq("status", status);
  }
  const { data, error } = await query;
  if (error) throw new Error(error.message);
  return data ?? [];
}

/**
 * Admin-only status change. RLS allows it for admins and the
 * log_status_history trigger writes the audit row automatically.
 */
export async function updateInquiryStatus(id: string, status: InquiryStatus): Promise<Inquiry> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("inquiries")
    .update({ status })
    .eq("id", id)
    .select()
    .single();
  if (error) throw new Error(error.message);
  return data;
}

export async function getStatusHistory(inquiryId: string): Promise<StatusHistory[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("inquiry_status_history")
    .select("*")
    .eq("inquiry_id", inquiryId)
    .order("created_at", { ascending: true });
  if (error) throw new Error(error.message);
  return data ?? [];
}

/** Admin-only internal notes. */
export async function getInquiryNotes(inquiryId: string): Promise<InquiryNote[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("inquiry_notes")
    .select("*")
    .eq("inquiry_id", inquiryId)
    .order("created_at", { ascending: true });
  if (error) throw new Error(error.message);
  return data ?? [];
}

export async function addInquiryNote(
  inquiryId: string,
  authorId: string,
  body: string,
): Promise<InquiryNote> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("inquiry_notes")
    .insert({ inquiry_id: inquiryId, author_id: authorId, body })
    .select()
    .single();
  if (error) throw new Error(error.message);
  return data;
}

export async function deleteInquiry(id: string): Promise<void> {
  const supabase = await createClient();
  const { error } = await supabase.from("inquiries").delete().eq("id", id);
  if (error) throw new Error(error.message);
}
