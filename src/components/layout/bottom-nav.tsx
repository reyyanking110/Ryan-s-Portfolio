"use client";

import { FolderGit2, Home, Layers, Mail } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

const ITEMS = [
  { label: "Home", href: "/", icon: Home, exact: true },
  { label: "Work", href: "/#work", icon: FolderGit2, exact: false },
  { label: "Services", href: "/#services", icon: Layers, exact: false },
  { label: "Contact", href: "/#contact", icon: Mail, exact: false },
] as const;

/** App-style bottom navigation for small screens (mobile-web-app pattern). */
export function BottomNav() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Mobile"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-paper/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md md:hidden"
    >
      <ul className="grid grid-cols-4">
        {ITEMS.map((item) => {
          const active = item.exact ? pathname === item.href : pathname === "/";
          return (
            <li key={item.label}>
              <Link
                href={item.href}
                aria-current={item.exact && active ? "page" : undefined}
                className={cn(
                  "flex min-h-14 flex-col items-center justify-center gap-1 text-[11px] font-medium transition-colors",
                  item.exact && active ? "text-gold" : "text-muted hover:text-ink",
                )}
              >
                <item.icon className="size-5" aria-hidden="true" />
                {item.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
