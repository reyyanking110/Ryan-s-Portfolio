import type { Metadata } from "next";
import { LogoutButton } from "@/components/features/logout-button";
import { PasswordForm } from "@/components/features/password-form";
import { Badge } from "@/components/ui/badge";
import { requireAuth } from "@/lib/auth";

export const metadata: Metadata = { title: "Settings" };

function formatDate(value: string | null | undefined) {
  if (!value) return "—";
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date(value));
}

export default async function SettingsPage() {
  const { user, profile } = await requireAuth("/settings");

  return (
    <div className="flex flex-col gap-6">
      <div>
        <p className="font-mono text-xs tracking-[0.2em] text-gold uppercase">Account</p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">
          Settings<span className="text-gold">.</span>
        </h1>
      </div>

      <section
        className="rounded-xl border border-line bg-surface p-5 sm:p-6"
        aria-labelledby="settings-account-title"
      >
        <h2 id="settings-account-title" className="text-lg font-bold tracking-tight">
          Account
        </h2>
        <dl className="mt-5 grid gap-4 sm:grid-cols-2">
          <div>
            <dt className="font-mono text-xs tracking-[0.18em] text-muted uppercase">Email</dt>
            <dd className="mt-1 text-sm font-medium break-all">{user.email}</dd>
          </div>
          <div>
            <dt className="font-mono text-xs tracking-[0.18em] text-muted uppercase">Role</dt>
            <dd className="mt-1.5">
              <Badge variant={profile?.role === "admin" ? "gold" : "outline"}>
                {profile?.role === "admin" ? "Admin" : "Client"}
              </Badge>
            </dd>
          </div>
          <div>
            <dt className="font-mono text-xs tracking-[0.18em] text-muted uppercase">
              Member since
            </dt>
            <dd className="mt-1 text-sm font-medium">{formatDate(profile?.created_at)}</dd>
          </div>
          <div>
            <dt className="font-mono text-xs tracking-[0.18em] text-muted uppercase">Session</dt>
            <dd className="mt-1">
              <LogoutButton variant="outline" size="sm">
                Sign out of this device
              </LogoutButton>
            </dd>
          </div>
        </dl>
      </section>

      <section
        className="rounded-xl border border-line bg-surface p-5 sm:p-6"
        aria-labelledby="settings-security-title"
      >
        <h2 id="settings-security-title" className="text-lg font-bold tracking-tight">
          Security
        </h2>
        <p className="mt-1 text-sm text-muted">Change the password you use to sign in.</p>
        <div className="mt-5">
          <PasswordForm />
        </div>
      </section>
    </div>
  );
}
