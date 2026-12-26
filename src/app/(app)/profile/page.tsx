import type { Metadata } from "next";
import { ProfileForm } from "@/components/features/profile-form";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { requireAuth } from "@/lib/auth";

export const metadata: Metadata = { title: "Profile" };

function formatDate(value: string | null | undefined) {
  if (!value) return "—";
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date(value));
}

export default async function ProfilePage() {
  const { user, profile } = await requireAuth("/profile");
  const displayName = profile?.display_name ?? user.email ?? "Client";

  return (
    <div className="flex flex-col gap-6">
      <div>
        <p className="font-mono text-xs tracking-[0.2em] text-gold uppercase">Account</p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">
          Profile<span className="text-gold">.</span>
        </h1>
      </div>

      <section
        className="rounded-xl border border-line bg-surface p-5 sm:p-6"
        aria-label="Account details"
      >
        <div className="flex flex-wrap items-center gap-4">
          <Avatar name={displayName} />
          <div className="min-w-0">
            <p className="truncate font-semibold">{displayName}</p>
            <p className="truncate text-sm text-muted">{user.email}</p>
          </div>
          <Badge variant={profile?.role === "admin" ? "gold" : "outline"} className="ml-auto">
            {profile?.role === "admin" ? "Admin" : "Client"}
          </Badge>
        </div>
        <dl className="mt-6 grid gap-4 border-t border-line pt-5 sm:grid-cols-2">
          <div>
            <dt className="font-mono text-xs tracking-[0.18em] text-muted uppercase">Email</dt>
            <dd className="mt-1 text-sm font-medium break-all">{user.email}</dd>
          </div>
          <div>
            <dt className="font-mono text-xs tracking-[0.18em] text-muted uppercase">
              Member since
            </dt>
            <dd className="mt-1 text-sm font-medium">{formatDate(profile?.created_at)}</dd>
          </div>
        </dl>
      </section>

      <section
        className="rounded-xl border border-line bg-surface p-5 sm:p-6"
        aria-labelledby="edit-profile-title"
      >
        <h2 id="edit-profile-title" className="text-lg font-bold tracking-tight">
          Edit profile
        </h2>
        <div className="mt-5">
          <ProfileForm displayName={profile?.display_name ?? ""} />
        </div>
      </section>
    </div>
  );
}
