"use server";

import { revalidatePath } from "next/cache";
import { requireAuth } from "@/lib/auth";
import { updateDisplayName } from "@/lib/data/profiles";
import { profileSchema } from "@/lib/validations";

export interface ProfileFormState {
  error?: string;
  success?: boolean;
}

export async function updateProfileAction(
  _prevState: ProfileFormState,
  formData: FormData,
): Promise<ProfileFormState> {
  void _prevState;
  const { user } = await requireAuth("/profile");

  const parsed = profileSchema.safeParse({ displayName: formData.get("displayName") });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid name." };
  }

  try {
    await updateDisplayName(user.id, parsed.data.displayName);
  } catch (error) {
    return { error: error instanceof Error ? error.message : "Could not save your profile." };
  }

  revalidatePath("/profile");
  revalidatePath("/dashboard");
  return { success: true };
}
