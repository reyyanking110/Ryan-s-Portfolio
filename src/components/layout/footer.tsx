import Image from "next/image";
import Link from "next/link";
import { CopyrightYear } from "@/components/layout/copyright-year";
import { BRAND, NAV_LINKS } from "@/lib/content";

export function Footer() {
  return (
    <footer className="border-t border-line bg-paper py-10">
      <div className="mx-auto flex w-[min(1120px,calc(100%-2rem))] flex-col gap-8 sm:flex-row sm:items-center sm:justify-between">
        <div>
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
              className="size-11 rounded-full object-cover"
            />
            <span className="leading-tight font-bold tracking-tight">
              Reyyan Graphix
              <span className="block font-mono text-[10px] tracking-[0.19em] text-gold">
                DESIGNZ
              </span>
            </span>
          </Link>
          <p className="mt-3 text-sm text-muted">
            © <CopyrightYear /> {BRAND.name}
          </p>
        </div>

        <nav aria-label="Footer" className="flex flex-wrap gap-x-6 gap-y-2 text-sm font-medium">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="text-muted transition-colors hover:text-gold-hover"
            >
              {link.label}
            </Link>
          ))}
          <a
            href={BRAND.github}
            target="_blank"
            rel="noreferrer"
            className="text-muted transition-colors hover:text-gold-hover"
          >
            GitHub ↗
          </a>
          <a
            href={BRAND.whatsapp}
            target="_blank"
            rel="noreferrer"
            className="text-muted transition-colors hover:text-gold-hover"
          >
            WhatsApp ↗
          </a>
          <a
            href={BRAND.instagram}
            target="_blank"
            rel="noreferrer"
            className="text-muted transition-colors hover:text-gold-hover"
          >
            Instagram ↗
          </a>
          <a href="#top" className="text-muted transition-colors hover:text-gold-hover">
            Back to top ↑
          </a>
        </nav>
      </div>
    </footer>
  );
}
