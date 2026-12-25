"use client";

import { ArrowUpRight, X } from "lucide-react";
import Link from "next/link";
import { BRAND, NAV_LINKS } from "@/lib/content";
import { cn } from "@/lib/utils";

interface MobileDrawerProps {
  open: boolean;
  onClose: () => void;
}

export function MobileDrawer({ open, onClose }: MobileDrawerProps) {
  return (
    <div
      aria-hidden={!open}
      className={cn(
        "fixed inset-0 z-50 md:hidden",
        open ? "pointer-events-auto" : "pointer-events-none",
      )}
    >
      <button
        type="button"
        aria-label="Close menu"
        tabIndex={open ? 0 : -1}
        onClick={onClose}
        className={cn(
          "absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity duration-300",
          open ? "opacity-100" : "opacity-0",
        )}
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Site menu"
        className={cn(
          "absolute top-0 right-0 flex h-full w-[85vw] max-w-sm flex-col border-l border-line bg-paper p-6 shadow-2xl transition-transform duration-300 ease-out",
          open ? "translate-x-0" : "translate-x-full",
        )}
      >
        <div className="mb-10 flex items-center justify-between">
          <span className="font-mono text-xs tracking-[0.2em] text-gold uppercase">Menu</span>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close menu"
            tabIndex={open ? 0 : -1}
            className="rounded-md border border-line p-2 text-ink transition-colors hover:border-gold"
          >
            <X className="size-5" aria-hidden="true" />
          </button>
        </div>

        <nav aria-label="Mobile navigation" className="flex flex-col">
          {NAV_LINKS.map((link, i) => (
            <Link
              key={link.href}
              href={link.href}
              tabIndex={open ? 0 : -1}
              onClick={onClose}
              className="flex items-center justify-between border-b border-line py-4 text-xl font-semibold text-ink transition-colors hover:text-gold"
            >
              <span>
                <span className="mr-3 font-mono text-xs text-gold">0{i + 1}</span>
                {link.label}
              </span>
              <ArrowUpRight className="size-5 text-muted" aria-hidden="true" />
            </Link>
          ))}
        </nav>

        <div className="mt-auto flex flex-col gap-3">
          <a
            href={BRAND.whatsapp}
            target="_blank"
            rel="noreferrer"
            tabIndex={open ? 0 : -1}
            className="inline-flex h-12 items-center justify-center rounded-md bg-gold font-semibold text-gold-ink transition-colors hover:bg-gold-hover"
          >
            Start a project ↗
          </a>
          <a
            href={BRAND.github}
            target="_blank"
            rel="noreferrer"
            tabIndex={open ? 0 : -1}
            className="inline-flex h-12 items-center justify-center rounded-md border border-line font-semibold text-ink transition-colors hover:border-gold"
          >
            GitHub ↗
          </a>
        </div>
      </div>
    </div>
  );
}
