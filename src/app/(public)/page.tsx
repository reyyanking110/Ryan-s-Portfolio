import Link from "next/link";
import { DesignPreview } from "@/components/features/design-preview";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { BRAND } from "@/lib/content";
import { cn } from "@/lib/utils";

/**
 * Step 1 preview page. The production homepage is ported in Step 3;
 * this page exists to review the layout shell + design system.
 */
export default function HomePage() {
  return (
    <>
      <section id="top" className="mx-auto w-[min(1120px,calc(100%-2rem))] py-16 sm:py-24">
        <p className="flex items-center gap-2.5 font-mono text-xs tracking-[0.2em] text-muted uppercase">
          <span aria-hidden="true" className="size-2 rounded-full bg-success" />
          Independent studio / Pakistan
        </p>
        <h1 className="mt-6 text-5xl font-bold tracking-tight sm:text-7xl">
          Reyyan
          <br />
          Abbas<span className="text-gold">.</span>
        </h1>
        <p className="mt-5 text-xl text-muted">
          Graphic &amp; web designer <span className="text-gold">/</span> Developer
        </p>
        <p className="mt-4 max-w-xl leading-relaxed text-muted">
          Next.js web-app foundation is live. This preview page showcases the layout shell and
          design system — public pages arrive in Step 3, accounts in Step 2.
        </p>
        <div className="mt-8 flex flex-wrap gap-4">
          <a href="#work" className={buttonVariants({ size: "lg" })}>
            Explore the shell ↓
          </a>
          <a
            href={BRAND.whatsapp}
            target="_blank"
            rel="noreferrer"
            className={buttonVariants({ variant: "secondary", size: "lg" })}
          >
            Start a project ↗
          </a>
        </div>
      </section>

      <section
        id="work"
        className="mx-auto w-[min(1120px,calc(100%-2rem))] border-t border-line py-16"
      >
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="font-mono text-xs tracking-[0.2em] text-gold uppercase">Portfolio</p>
            <h2 className="mt-3 text-4xl font-bold tracking-tight">
              Selected work<span className="text-gold">.</span>
            </h2>
          </div>
          <Badge variant="outline">Projects move to Supabase in Step 3</Badge>
        </div>
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((n) => (
            <Card key={n}>
              <Skeleton className="h-44 rounded-t-xl rounded-b-none" />
              <CardHeader>
                <CardTitle>Project preview {n}</CardTitle>
                <CardDescription>
                  Card + skeleton primitives from the design system. Real projects load from the
                  database next.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Badge variant={n === 1 ? "gold" : "default"}>Coming in Step 3</Badge>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      <section
        id="services"
        className="mx-auto w-[min(1120px,calc(100%-2rem))] border-t border-line py-16"
      >
        <p className="font-mono text-xs tracking-[0.2em] text-gold uppercase">What I do</p>
        <h2 className="mt-3 text-4xl font-bold tracking-tight">
          Design system<span className="text-gold">.</span>
        </h2>
        <p className="mt-3 max-w-2xl text-muted">
          Buttons, forms, avatar, badges, modal and toasts — the reusable UI layer every later
          feature (auth, dashboard, admin) is built from.
        </p>
        <div id="about" className="mt-8">
          <DesignPreview />
        </div>
      </section>

      <section
        id="contact"
        className="mx-auto w-[min(1120px,calc(100%-2rem))] border-t border-line py-16"
      >
        <Card className="bg-raised">
          <CardHeader>
            <CardTitle className="text-2xl">Step 1 complete — review &amp; approve</CardTitle>
            <CardDescription>
              Check the navbar, mobile drawer (resize narrow), bottom navigation, intro loader
              (plays once per tab session), modal, toasts and form controls. Next: layouts and
              Supabase auth.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-3">
            <Link href="/" className={cn(buttonVariants())}>
              Back to top ↑
            </Link>
            <a href="#top" className={buttonVariants({ variant: "secondary" })}>
              Review hero shell
            </a>
          </CardContent>
        </Card>
      </section>
    </>
  );
}
