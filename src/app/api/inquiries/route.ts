import { NextResponse } from "next/server";
import { getCurrentProfile } from "@/lib/auth";
import { createInquiry } from "@/lib/data/inquiries";
import { inquirySchema } from "@/lib/validations";

/**
 * POST /api/inquiries — create a project inquiry.
 *
 * Guests must provide name + email (also enforced by the DB check + RLS).
 * Signed-in users are linked automatically and identity fields default
 * to their profile. Validation happens here and again in Postgres RLS.
 */
export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Request body must be JSON." }, { status: 400 });
  }

  const parsed = inquirySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: parsed.error.issues[0]?.message ?? "Validation failed.",
        issues: parsed.error.issues.map((issue) => ({
          path: issue.path.join("."),
          message: issue.message,
        })),
      },
      { status: 400 },
    );
  }

  const { user, profile } = await getCurrentProfile();
  const data = parsed.data;

  if (!user && (!data.name || !data.email)) {
    return NextResponse.json(
      {
        error: "Please add your name and a valid email so I can reply.",
        issues: [
          ...(data.name ? [] : [{ path: "name", message: "Name is required" }]),
          ...(data.email ? [] : [{ path: "email", message: "Email is required" }]),
        ],
      },
      { status: 400 },
    );
  }

  try {
    const inquiry = await createInquiry({
      user_id: user?.id ?? null,
      name: data.name ?? profile?.display_name ?? user?.email ?? null,
      email: data.email ?? profile?.email ?? user?.email ?? null,
      phone: data.phone ?? null,
      service: data.service ?? null,
      budget: data.budget ?? null,
      message: data.message,
    });
    return NextResponse.json({ ok: true, id: inquiry.id }, { status: 201 });
  } catch (error) {
    console.error("POST /api/inquiries failed:", error);
    return NextResponse.json(
      { error: "Could not save your inquiry right now. Please try again shortly." },
      { status: 500 },
    );
  }
}
