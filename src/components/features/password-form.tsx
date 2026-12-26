"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/components/ui/toast";
import { createClient } from "@/lib/supabase/browser";

export function PasswordForm() {
  const { toast } = useToast();
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    const form = event.currentTarget;
    const data = new FormData(form);
    const password = String(data.get("password") ?? "");
    const confirm = String(data.get("confirmPassword") ?? "");

    if (password.length < 8) {
      setError("Use at least 8 characters.");
      return;
    }
    if (password !== confirm) {
      setError("Passwords do not match.");
      return;
    }

    setBusy(true);
    const supabase = createClient();
    const { error: authError } = await supabase.auth.updateUser({ password });
    setBusy(false);
    if (authError) {
      setError(authError.message);
      return;
    }
    form.reset();
    toast({ title: "Password updated", variant: "success" });
  }

  return (
    <form onSubmit={onSubmit} className="flex max-w-md flex-col gap-5" noValidate>
      {error ? (
        <p
          role="alert"
          className="rounded-md border border-error/40 bg-error/10 px-4 py-3 text-sm text-error"
        >
          {error}
        </p>
      ) : null}
      <div className="flex flex-col gap-2">
        <Label htmlFor="settings-password">New password</Label>
        <Input
          id="settings-password"
          name="password"
          type="password"
          autoComplete="new-password"
          required
          placeholder="At least 8 characters"
        />
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="settings-confirm">Confirm new password</Label>
        <Input
          id="settings-confirm"
          name="confirmPassword"
          type="password"
          autoComplete="new-password"
          required
          placeholder="Repeat the new password"
        />
      </div>
      <Button type="submit" disabled={busy} className="self-start">
        {busy ? "Updating…" : "Update password"}
      </Button>
    </form>
  );
}
