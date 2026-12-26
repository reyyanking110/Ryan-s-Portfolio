"use client";

import type { ComponentType } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ArrowUpRight,
  FolderGit2,
  Inbox,
  LayoutDashboard,
  Settings,
  UserRound,
  Wrench,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface SideNavItem {
  href: string;
  label: string;
  icon: ComponentType<{ className?: string; "aria-hidden"?: boolean | "true" | "false" }>;
  isActive: (pathname: string) => boolean;
}

const APP_ITEMS: SideNavItem[] = [
  {
    href: "/dashboard",
    label: "Dashboard",
    icon: LayoutDashboard,
    isActive: (p) => p.startsWith("/dashboard"),
  },
  {
    href: "/profile",
    label: "Profile",
    icon: UserRound,
    isActive: (p) => p.startsWith("/profile"),
  },
  {
    href: "/settings",
    label: "Settings",
    icon: Settings,
    isActive: (p) => p.startsWith("/settings"),
  },
];

const ADMIN_ITEMS: SideNavItem[] = [
  {
    href: "/admin",
    label: "Inbox",
    icon: Inbox,
    isActive: (p) => p === "/admin" || p.startsWith("/admin/inquiries"),
  },
  {
    href: "/admin/projects",
    label: "Projects",
    icon: FolderGit2,
    isActive: (p) => p.startsWith("/admin/projects"),
  },
  {
    href: "/admin/services",
    label: "Services",
    icon: Wrench,
    isActive: (p) => p.startsWith("/admin/services"),
  },
];

const linkBase =
  "inline-flex shrink-0 items-center gap-2.5 rounded-md px-3.5 py-2.5 text-sm font-medium transition-colors";
const activeClass = "bg-gold text-gold-ink";
const idleClass = "border border-line text-muted hover:border-gold hover:text-ink";

/** Sidebar nav for the client portal (app) and admin shells. */
export function SideNav({ variant }: { variant: "app" | "admin" }) {
  const pathname = usePathname();
  const items = variant === "app" ? APP_ITEMS : ADMIN_ITEMS;

  return (
    <nav
      aria-label={variant === "app" ? "Account" : "Admin"}
      className="flex gap-2 overflow-x-auto pb-1 md:flex-col md:items-stretch md:overflow-visible md:pb-0"
    >
      {items.map((item) => {
        const Icon = item.icon;
        const active = item.isActive(pathname);
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active ? "page" : undefined}
            className={cn(linkBase, active ? activeClass : idleClass)}
          >
            <Icon className="size-4" aria-hidden="true" />
            {item.label}
          </Link>
        );
      })}
      {variant === "admin" ? (
        <>
          <Link href="/dashboard" className={cn(linkBase, idleClass)}>
            <LayoutDashboard className="size-4" aria-hidden="true" />
            Client dashboard
          </Link>
          <Link href="/" className={cn(linkBase, idleClass)}>
            View site
            <ArrowUpRight className="size-4" aria-hidden="true" />
          </Link>
        </>
      ) : null}
    </nav>
  );
}
