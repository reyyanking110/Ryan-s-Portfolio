"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { addInquiryNote, deleteInquiry, updateInquiryStatus } from "@/lib/data/inquiries";
import { createProject, deleteProject, updateProject } from "@/lib/data/projects";
import { createService, deleteService, updateService } from "@/lib/data/services";
import {
  inquiryNoteSchema,
  inquiryStatusSchema,
  projectSchema,
  serviceSchema,
} from "@/lib/validations";

export interface AdminFormState {
  error?: string;
  success?: boolean;
}

function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : "Something went wrong. Please try again.";
}

function formString(formData: FormData, key: string): string {
  const value = formData.get(key);
  return typeof value === "string" ? value : "";
}

function revalidateInquiry(id: string) {
  revalidatePath("/admin");
  revalidatePath(`/admin/inquiries/${id}`);
  revalidatePath("/dashboard");
  revalidatePath(`/dashboard/inquiries/${id}`);
}

/** Admin: move an inquiry through the pipeline (history logged by DB trigger). */
export async function updateInquiryStatusAction(
  _prevState: AdminFormState,
  formData: FormData,
): Promise<AdminFormState> {
  void _prevState;
  await requireAdmin("/admin");

  const id = formString(formData, "id");
  const parsed = inquiryStatusSchema.safeParse({ status: formString(formData, "status") });
  if (!id || !parsed.success) return { error: "Invalid status selection." };

  try {
    await updateInquiryStatus(id, parsed.data.status);
  } catch (error) {
    return { error: errorMessage(error) };
  }
  revalidateInquiry(id);
  return { success: true };
}

/** Admin: add an internal note to an inquiry thread. */
export async function addInquiryNoteAction(
  _prevState: AdminFormState,
  formData: FormData,
): Promise<AdminFormState> {
  void _prevState;
  const { user } = await requireAdmin("/admin");

  const id = formString(formData, "id");
  const parsed = inquiryNoteSchema.safeParse({ body: formString(formData, "body") });
  if (!id || !parsed.success) {
    return {
      error: parsed.success
        ? "Invalid inquiry."
        : (parsed.error.issues[0]?.message ?? "Invalid note."),
    };
  }

  try {
    await addInquiryNote(id, user.id, parsed.data.body);
  } catch (error) {
    return { error: errorMessage(error) };
  }
  revalidatePath(`/admin/inquiries/${id}`);
  return { success: true };
}

/** Admin: delete an inquiry and return to the inbox. */
export async function deleteInquiryAction(formData: FormData): Promise<void> {
  await requireAdmin("/admin");
  const id = formString(formData, "id");
  if (!id) redirect("/admin");
  await deleteInquiry(id);
  revalidatePath("/admin");
  revalidatePath("/dashboard");
  redirect("/admin");
}

/** Admin: create or update a portfolio project. */
export async function saveProjectAction(
  _prevState: AdminFormState,
  formData: FormData,
): Promise<AdminFormState> {
  void _prevState;
  await requireAdmin("/admin/projects");

  const id = formString(formData, "id") || undefined;
  const parsed = projectSchema.safeParse({
    title: formString(formData, "title"),
    slug: formString(formData, "slug"),
    category: formString(formData, "category"),
    description: formString(formData, "description"),
    imageUrl: formString(formData, "imageUrl"),
    imageAlt: formString(formData, "imageAlt"),
    linkUrl: formString(formData, "linkUrl"),
    repoUrl: formString(formData, "repoUrl"),
    sortOrder: formString(formData, "sortOrder"),
    published: formData.get("published") === "on",
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid project details." };
  }

  const d = parsed.data;
  const payload = {
    title: d.title,
    slug: d.slug,
    category: d.category ?? null,
    description: d.description ?? null,
    image_url: d.imageUrl ?? null,
    image_alt: d.imageAlt ?? null,
    link_url: d.linkUrl ?? null,
    repo_url: d.repoUrl ?? null,
    sort_order: d.sortOrder,
    published: d.published,
  };

  try {
    if (id) {
      await updateProject(id, payload);
    } else {
      await createProject(payload);
    }
  } catch (error) {
    return { error: errorMessage(error) };
  }

  revalidatePath("/admin/projects");
  revalidatePath("/");
  revalidatePath(`/projects/${d.slug}`);
  if (!id) redirect("/admin/projects");
  return { success: true };
}

/** Admin: delete a project. */
export async function deleteProjectAction(formData: FormData): Promise<void> {
  await requireAdmin("/admin/projects");
  const id = formString(formData, "id");
  if (!id) return;
  await deleteProject(id);
  revalidatePath("/admin/projects");
  revalidatePath("/");
}

/** Admin: create or update a service offering. */
export async function saveServiceAction(
  _prevState: AdminFormState,
  formData: FormData,
): Promise<AdminFormState> {
  void _prevState;
  await requireAdmin("/admin/services");

  const id = formString(formData, "id") || undefined;
  const parsed = serviceSchema.safeParse({
    name: formString(formData, "name"),
    description: formString(formData, "description"),
    sortOrder: formString(formData, "sortOrder"),
    active: formData.get("active") === "on",
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid service details." };
  }

  const d = parsed.data;
  const payload = {
    name: d.name,
    description: d.description ?? null,
    sort_order: d.sortOrder,
    active: d.active,
  };

  try {
    if (id) {
      await updateService(id, payload);
    } else {
      await createService(payload);
    }
  } catch (error) {
    return { error: errorMessage(error) };
  }

  revalidatePath("/admin/services");
  revalidatePath("/");
  if (!id) redirect("/admin/services");
  return { success: true };
}

/** Admin: delete a service. */
export async function deleteServiceAction(formData: FormData): Promise<void> {
  await requireAdmin("/admin/services");
  const id = formString(formData, "id");
  if (!id) return;
  await deleteService(id);
  revalidatePath("/admin/services");
  revalidatePath("/");
}
