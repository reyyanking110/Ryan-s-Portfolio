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

export const NAV_LINKS = [
  { label: "Work", href: "/#work" },
  { label: "About", href: "/#about" },
  { label: "Services", href: "/#services" },
  { label: "Contact", href: "/#contact" },
] as const;
