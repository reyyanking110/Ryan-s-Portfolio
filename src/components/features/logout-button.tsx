"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { LogOut } from "lucide-react";
import { Button, type ButtonProps } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/browser";

interface LogoutButtonProps extends Omit<ButtonProps, "onClick"> {
  afterSignOut?: () => void;
}

export function LogoutButton({ children, afterSignOut, ...props }: LogoutButtonProps) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  async function signOut() {
    setBusy(true);
    const supabase = createClient();
    await supabase.auth.signOut();
    afterSignOut?.();
    router.push("/");
    router.refresh();
  }

  return (
    <Button {...props} onClick={signOut} disabled={busy}>
      <LogOut aria-hidden="true" />
      {busy ? "Signing out…" : (children ?? "Sign out")}
    </Button>
  );
}
