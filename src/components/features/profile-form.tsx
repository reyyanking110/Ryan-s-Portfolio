"use client";

import { useActionState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { updateProfileAction, type ProfileFormState } from "@/app/(app)/profile/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/components/ui/toast";

export function ProfileForm({ displayName }: { displayName: string }) {
  const router = useRouter();
  const { toast } = useToast();
  const [state, formAction, pending] = useActionState<ProfileFormState, FormData>(
    updateProfileAction,
    {},
  );

  useEffect(() => {
    if (state?.success) {
      toast({ title: "Profile saved", variant: "success" });
      router.refresh();
    }
  }, [state, router, toast]);

  return (
    <form action={formAction} className="flex max-w-md flex-col gap-5" noValidate>
      {state?.error ? (
        <p
          role="alert"
          className="rounded-md border border-error/40 bg-error/10 px-4 py-3 text-sm text-error"
        >
          {state.error}
        </p>
      ) : null}
      <div className="flex flex-col gap-2">
        <Label htmlFor="profile-name">Display name</Label>
        <Input
          id="profile-name"
          name="displayName"
          type="text"
          autoComplete="name"
          required
          defaultValue={displayName}
          placeholder="Your name"
        />
        <p className="text-xs text-muted">Shown on your inquiries and dashboard greeting.</p>
      </div>
      <Button type="submit" disabled={pending} className="self-start">
        {pending ? "Saving…" : "Save profile"}
      </Button>
    </form>
  );
}
