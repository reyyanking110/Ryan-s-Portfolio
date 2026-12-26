import { createClient, createPublicClient } from "@/lib/supabase/server";
import type { Tables, TablesInsert, TablesUpdate } from "@/lib/supabase/database.types";

export type Project = Tables<"projects">;
export type ProjectInsert = TablesInsert<"projects">;
export type ProjectUpdate = TablesUpdate<"projects">;

/**
 * Graceful-degradation fallback mirroring the migration seed
 * (supabase/migrations/20261225000000_initial_schema.sql). Used ONLY
 * when the database is unreachable, so the public site never renders
 * blank; a successful query (even an empty one) always wins.
 */
const FALLBACK_TIMESTAMP = "2026-01-01T00:00:00.000Z";

const FALLBACK_PROJECTS: Project[] = [
  {
    id: "seed-flappy-club",
    slug: "flappy-club",
    title: "Flappy Club",
    category: "BROWSER GAME",
    description:
      "A browser-based Flappy Bird game with keyboard and touch controls, local high scores and a playful retro-inspired interface.",
    image_url: "/previews/flappy.webp",
    image_alt: "Flappy Club game screen with a yellow bird and local high scores",
    link_url: "https://ryangame.vercel.app",
    repo_url: "https://github.com/reyyanking110/Ryan-s-Game",
    sort_order: 0,
    published: true,
    created_at: FALLBACK_TIMESTAMP,
    updated_at: FALLBACK_TIMESTAMP,
  },
  {
    id: "seed-flow-prompt-assistant",
    slug: "flow-prompt-assistant",
    title: "Flow Prompt Assistant",
    category: "CREATOR TOOL",
    description:
      "A tool for turning spoken or written video ideas into ready-to-use prompts for Google Flow, with Urdu, Hindi and Hinglish input.",
    image_url: "/previews/flow.webp",
    image_alt: "Flow Prompt Assistant's Urdu and Roman Urdu video idea input",
    link_url: "https://pmp4flow.vercel.app",
    repo_url: "https://github.com/reyyanking110/Video-prompt-gent",
    sort_order: 1,
    published: true,
    created_at: FALLBACK_TIMESTAMP,
    updated_at: FALLBACK_TIMESTAMP,
  },
  {
    id: "seed-blinklens",
    slug: "blinklens",
    title: "BlinkLens",
    category: "COMPUTER VISION",
    description:
      "A real-time browser tool that tracks eye blinks, head pose and facial expressions using a device's camera and MediaPipe.",
    image_url: "/previews/blink.webp",
    image_alt: "BlinkLens interface showing inactive camera, blink count and expression metrics",
    link_url: "https://blink-catcher.vercel.app",
    repo_url: "https://github.com/reyyanking110/blink-eye-catcher",
    sort_order: 2,
    published: true,
    created_at: FALLBACK_TIMESTAMP,
    updated_at: FALLBACK_TIMESTAMP,
  },
  {
    id: "seed-reyyan-graphix-designz",
    slug: "reyyan-graphix-designz",
    title: "Reyyan Graphix Designz",
    category: "PERSONAL PORTFOLIO",
    description:
      "My own portfolio, bringing development projects, services and contact information together in one place.",
    image_url: "/previews/portfolio.webp",
    image_alt: "The redesigned Reyyan Graphix portfolio homepage with its clean layout",
    link_url: "https://ryangraphix.vercel.app",
    repo_url: "https://github.com/reyyanking110/Ryan-s-Portfolio",
    sort_order: 3,
    published: true,
    created_at: FALLBACK_TIMESTAMP,
    updated_at: FALLBACK_TIMESTAMP,
  },
];

/** Published projects for the public site (RLS also enforces this). */
export async function getPublishedProjects(): Promise<Project[]> {
  const supabase = createPublicClient();
  const { data, error } = await supabase
    .from("projects")
    .select("*")
    .eq("published", true)
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: true });
  if (error) {
    console.error("getPublishedProjects failed:", error.message);
    return FALLBACK_PROJECTS;
  }
  return data ?? [];
}

export async function getProjectBySlug(slug: string): Promise<Project | null> {
  const supabase = createPublicClient();
  const { data, error } = await supabase
    .from("projects")
    .select("*")
    .eq("slug", slug)
    .maybeSingle();
  if (error) {
    console.error("getProjectBySlug failed:", error.message);
    return FALLBACK_PROJECTS.find((project) => project.slug === slug) ?? null;
  }
  return data;
}

/** All projects including drafts — admin only (RLS enforced). */
export async function getAllProjects(): Promise<Project[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("projects")
    .select("*")
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: true });
  if (error) throw new Error(error.message);
  return data ?? [];
}

export async function createProject(input: ProjectInsert): Promise<Project> {
  const supabase = await createClient();
  const { data, error } = await supabase.from("projects").insert(input).select().single();
  if (error) throw new Error(error.message);
  return data;
}

export async function updateProject(id: string, input: ProjectUpdate): Promise<Project> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("projects")
    .update(input)
    .eq("id", id)
    .select()
    .single();
  if (error) throw new Error(error.message);
  return data;
}

export async function getProjectById(id: string): Promise<Project | null> {
  const supabase = await createClient();
  const { data, error } = await supabase.from("projects").select("*").eq("id", id).maybeSingle();
  if (error) throw new Error(error.message);
  return data;
}

export async function deleteProject(id: string): Promise<void> {
  const supabase = await createClient();
  const { error } = await supabase.from("projects").delete().eq("id", id);
  if (error) throw new Error(error.message);
}
