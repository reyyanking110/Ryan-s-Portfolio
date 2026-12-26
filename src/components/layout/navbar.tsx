"use client";

import { ArrowUpRight } from "lucide-react";
import type { User } from "@supabase/supabase-js";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { MobileDrawer } from "@/components/layout/mobile-drawer";
import { buttonVariants } from "@/components/ui/button";
import { BRAND, NAV_LINKS } from "@/lib/content";
import { createClient } from "@/lib/supabase/browser";
import { cn } from "@/lib/utils";

function labelForUser(user: User): string {
  const meta = user.user_metadata?.display_name ?? user.user_metadata?.full_name;
  return typeof meta === "string" && meta.trim() ? meta : (user.email ?? "Account");
}

export function Navbar() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [authLoaded, setAuthLoaded] = useState(false);
  const [userLabel, setUserLabel] = useState<string | null>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);

  const close = (returnFocus = false) => {
    setOpen(false);
    if (returnFocus) toggleRef.current?.focus();
  };

  // Track the auth session (BroadcastReceiver pattern via onAuthStateChange).
  useEffect(() => {
    let mounted = true;
    const supabase = createClient();

    supabase.auth.getSession().then(({ data: { session } }) => {
      if (!mounted) return;
      setAuthLoaded(true);
      setUserLabel(session?.user ? labelForUser(session.user) : null);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!mounted) return;
      setAuthLoaded(true);
      setUserLabel(session?.user ? labelForUser(session.user) : null);
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") close(true);
    };
    const desktopQuery = window.matchMedia("(min-width: 768px)");
    const onViewportChange = (e: MediaQueryListEvent) => {
      if (e.matches) setOpen(false);
    };
    document.addEventListener("keydown", onKeyDown);
    desktopQuery.addEventListener("change", onViewportChange);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      desktopQuery.removeEventListener("change", onViewportChange);
    };
  }, [open]);

  async function signOut() {
    const supabase = createClient();
    await supabase.auth.signOut();
    setUserLabel(null);
    setOpen(false);
    router.push("/");
    router.refresh();
  }

  const firstName = userLabel?.split(" ")[0];

  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <header className="sticky top-0 z-40 border-b border-line bg-paper/90 backdrop-blur-md">
        <div className="mx-auto flex h-[76px] w-[min(1120px,calc(100%-2rem))] items-center justify-between gap-4">
          <Link
            href="/"
            className="flex items-center gap-3"
            aria-label="Reyyan Graphix Designz home"
          >
            <Image
              src="/brand/logo.webp"
              alt=""
              width={48}
              height={48}
              className="size-11 rounded-full object-cover sm:size-12"
            />
            <span className="leading-tight font-bold tracking-tight">
              Reyyan Graphix
              <span className="block font-mono text-[10px] tracking-[0.19em] text-gold">
                DESIGNZ
              </span>
            </span>
          </Link>

          <nav aria-label="Main navigation" className="hidden items-center gap-6 md:flex lg:gap-8">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="text-sm font-medium text-ink/80 transition-colors hover:text-gold-hover"
              >
                {link.label}
              </Link>
            ))}

            {authLoaded ? (
              userLabel ? (
                <>
                  <span className="hidden text-sm text-muted xl:inline">Hi, {firstName}</span>
                  <Link href="/dashboard" className={buttonVariants({ size: "sm" })}>
                    Dashboard
                  </Link>
                </>
              ) : (
                <>
                  <Link href="/login" className={buttonVariants({ variant: "ghost", size: "sm" })}>
                    Log in
                  </Link>
                  <Link href="/signup" className={buttonVariants({ size: "sm" })}>
                    Sign up
                  </Link>
                </>
              )
            ) : (
              <span aria-hidden="true" className="h-9 w-28" />
            )}

            <a
              href={BRAND.whatsapp}
              target="_blank"
              rel="noreferrer"
              className={cn(
                buttonVariants({ variant: "secondary", size: "sm" }),
                "hidden lg:inline-flex",
              )}
            >
              Start a project <ArrowUpRight className="size-4" aria-hidden="true" />
            </a>
          </nav>

          <button
            ref={toggleRef}
            type="button"
            aria-expanded={open}
            aria-controls="mobile-drawer"
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => setOpen(!open)}
            className="inline-flex min-h-11 items-center gap-2 rounded-md border border-line px-3 text-sm font-semibold text-ink md:hidden"
          >
            {open ? "Close" : "Menu"}
          </button>
        </div>
      </header>

      <div id="mobile-drawer" className={cn(!open && "hidden")}>
        <MobileDrawer
          open={open}
          onClose={() => close()}
          userLabel={userLabel}
          onSignOut={signOut}
        />
      </div>
    </>
  );
}
