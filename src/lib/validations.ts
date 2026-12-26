import { z } from "zod";

export const INQUIRY_STATUSES = [
  "new",
  "in_discussion",
  "quoted",
  "in_progress",
  "completed",
  "cancelled",
] as const;

export const INQUIRY_STATUS_LABELS: Record<(typeof INQUIRY_STATUSES)[number], string> = {
  new: "New",
  in_discussion: "In discussion",
  quoted: "Quoted",
  in_progress: "In progress",
  completed: "Completed",
  cancelled: "Cancelled",
};

const optionalTrimmed = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .optional()
    .transform((value) => (value ? value : undefined));

export const loginSchema = z.object({
  email: z.string().trim().max(254).pipe(z.email("Enter a valid email address")),
  password: z.string().min(6, "Password must be at least 6 characters").max(72),
});

export const signupSchema = z.object({
  displayName: z.string().trim().min(2, "Name is too short").max(80),
  email: z.string().trim().max(254).pipe(z.email("Enter a valid email address")),
  password: z.string().min(8, "Use at least 8 characters").max(72),
});

/**
 * Inquiry payload from the public contact form. Guests must supply name +
 * email (enforced again by the DB check constraint and RLS); signed-in
 * users may omit them and inherit their profile identity server-side.
 */
export const inquirySchema = z.object({
  name: optionalTrimmed(120),
  email: z
    .string()
    .trim()
    .max(254)
    .optional()
    .transform((value) => (value ? value : undefined))
    .pipe(z.email("Enter a valid email address").optional()),
  phone: optionalTrimmed(40),
  service: optionalTrimmed(120),
  budget: optionalTrimmed(120),
  message: z.string().trim().min(10, "Tell me a little more (10+ characters)").max(5000),
});

export const profileSchema = z.object({
  displayName: z.string().trim().min(2, "Name is too short").max(80),
});

const optionalUrl = z
  .string()
  .trim()
  .max(500)
  .optional()
  .transform((value) => (value ? value : undefined))
  .pipe(
    z
      .url("Enter a valid URL")
      .or(z.string().startsWith("/", "Use a site path or full URL"))
      .optional(),
  );

export const projectSchema = z.object({
  title: z.string().trim().min(2).max(160),
  slug: z
    .string()
    .trim()
    .min(2)
    .max(120)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Lowercase letters, numbers and hyphens only"),
  category: optionalTrimmed(80),
  description: optionalTrimmed(2000),
  imageUrl: optionalTrimmed(500),
  imageAlt: optionalTrimmed(300),
  linkUrl: optionalUrl,
  repoUrl: optionalUrl,
  sortOrder: z.coerce.number().int().min(0).max(9999),
  published: z.boolean(),
});

export const serviceSchema = z.object({
  name: z.string().trim().min(2).max(120),
  description: optionalTrimmed(1000),
  sortOrder: z.coerce.number().int().min(0).max(9999),
  active: z.boolean(),
});

export const inquiryStatusSchema = z.object({
  status: z.enum(INQUIRY_STATUSES),
});

export const inquiryNoteSchema = z.object({
  body: z.string().trim().min(1, "Note cannot be empty").max(5000),
});
