/**
 * Static site content used by the layout/shell.
 * Project/service content moves to Supabase in Steps 2–3
 * (see supabase/seed.sql); brand contact links stay here.
 */
export const BRAND = {
  name: "Reyyan Graphix Designz",
  shortMark: "Reyyan Graphix",
  owner: "Syed Reyyan Abbas Rizvi",
  github: "https://github.com/reyyanking110",
  instagram: "https://instagram.com/syed_reyyan_abbas110",
  whatsapp: "https://wa.me/923239548457",
  email: "reyyanabbas658@gmail.com",
  phone: "+92 323 9548457",
} as const;

export const SITE_URL = "https://ryangraphix.vercel.app";

/**
 * Technologies per project slug, sourced from each GitHub repo's
 * language data (plus MediaPipe for BlinkLens, per its own project
 * description). Only factual entries — extend when repos change.
 */
export const PROJECT_TECH: Record<string, readonly string[]> = {
  "flappy-club": ["TypeScript", "HTML", "CSS"],
  "flow-prompt-assistant": ["TypeScript", "HTML", "CSS"],
  blinklens: ["TypeScript", "HTML", "CSS", "MediaPipe"],
};

export const NAV_LINKS = [
  { label: "Work", href: "/#work" },
  { label: "About", href: "/#about" },
  { label: "Services", href: "/#services" },
  { label: "Contact", href: "/#contact" },
] as const;
