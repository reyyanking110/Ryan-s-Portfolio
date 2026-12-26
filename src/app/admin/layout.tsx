import type { ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { LogoutButton } from "@/components/features/logout-button";
import { SideNav } from "@/components/layout/side-nav";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { requireAdmin } from "@/lib/auth";

/**
 * Admin shell. requireAdmin enforces role='admin' server-side (the proxy
 * only checks sign-in); RLS policies enforce it again in Postgres.
 */
export default async function AdminLayout({ children }: { children: ReactNode }) {
  const { user, profile } = await requireAdmin("/admin");
  const displayName = profile?.display_name ?? user.email ?? "Admin";

  return (
    <div className="mx-auto w-[min(1120px,calc(100%-2rem))] py-6 sm:py-10">
      <header className="mb-8 flex items-center justify-between gap-4">
        <Link href="/admin" className="flex items-center gap-3" aria-label="Admin inbox">
          <Image
            src="/brand/logo.webp"
            alt=""
            width={40}
            height={40}
            className="size-10 rounded-full object-cover"
          />
          <span className="leading-tight font-bold tracking-tight">
            Reyyan Graphix
            <span className="block font-mono text-[10px] tracking-[0.19em] text-gold">
              ADMIN CONSOLE
            </span>
          </span>
        </Link>
        <Link href="/" className="text-sm font-medium text-muted transition-colors hover:text-gold">
          View site ↗
        </Link>
      </header>

      <div className="flex flex-col gap-6 md:flex-row md:gap-8">
        <aside className="md:w-64 md:shrink-0">
          <div className="space-y-4 md:sticky md:top-6">
            <div className="flex items-center gap-3 rounded-xl border border-line bg-surface p-4">
              <Avatar name={displayName} />
              <div className="min-w-0 flex-1">
                <p className="truncate font-semibold">{displayName}</p>
                <p className="truncate text-xs text-muted">{user.email}</p>
              </div>
              <Badge variant="gold">Admin</Badge>
            </div>
            <SideNav variant="admin" />
            <LogoutButton className="hidden w-full md:inline-flex" />
          </div>
        </aside>

        <main id="main" className="min-w-0 flex-1">
          {children}
        </main>
      </div>
    </div>
  );
}
