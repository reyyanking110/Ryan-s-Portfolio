"use client";

import { ArrowUpRight, Menu } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { MobileDrawer } from "@/components/layout/mobile-drawer";
import { BRAND, NAV_LINKS } from "@/lib/content";
import { cn } from "@/lib/utils";

export function Navbar() {
  const [open, setOpen] = useState(false);
  const toggleRef = useRef<HTMLButtonElement>(null);

  const close = (returnFocus = false) => {
    setOpen(false);
    if (returnFocus) toggleRef.current?.focus();
  };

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

          <nav aria-label="Main navigation" className="hidden items-center gap-8 md:flex">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="text-sm font-medium text-ink/80 transition-colors hover:text-gold-hover"
              >
                {link.label}
              </Link>
            ))}
            <a
              href={BRAND.whatsapp}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded-md border border-[#57492c] px-4 py-2.5 text-sm font-semibold text-gold transition-colors hover:border-gold hover:text-gold-hover"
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
            <Menu className="size-5" aria-hidden="true" />
          </button>
        </div>
      </header>

      <div id="mobile-drawer" className={cn(!open && "hidden")}>
        <MobileDrawer open={open} onClose={() => close()} />
      </div>
    </>
  );
}
