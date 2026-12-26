import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { ContactForm } from "@/components/features/contact-form";
import { buttonVariants } from "@/components/ui/button";
import { BRAND } from "@/lib/content";
import { getPublishedProjects } from "@/lib/data/projects";
import { getActiveServices } from "@/lib/data/services";

export const metadata: Metadata = {
  title: { absolute: "Reyyan Graphix Designz | Graphic & Web Designer in Pakistan" },
  description:
    "Syed Reyyan Abbas Rizvi — graphic & web designer and developer crafting websites, browser tools and brand identities from Pakistan.",
  alternates: { canonical: "/" },
};

const CHANNEL = {
  name: "Voice of Shahnaz Abidi",
  handle: "@voiceofshahnazabidi",
  url: "https://youtube.com/@voiceofshahnazabidi",
  desc: "Alongside web projects, I work on content, thumbnails and channel branding for soulful recitations and heartfelt content.",
} as const;

const structuredData = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Person",
      "@id": "https://ryangraphix.vercel.app/#person",
      name: BRAND.owner,
      alternateName: BRAND.name,
      jobTitle: "Graphic & Web Designer / Developer",
      url: "https://ryangraphix.vercel.app/",
      email: `mailto:${BRAND.email}`,
      telephone: BRAND.phone,
      address: { "@type": "PostalAddress", addressCountry: "PK" },
      sameAs: [BRAND.github, BRAND.instagram, CHANNEL.url],
    },
    {
      "@type": "WebSite",
      "@id": "https://ryangraphix.vercel.app/#website",
      url: "https://ryangraphix.vercel.app/",
      name: BRAND.name,
      publisher: { "@id": "https://ryangraphix.vercel.app/#person" },
      inLanguage: "en",
    },
  ],
};

const sectionWrap = "mx-auto w-[min(1120px,calc(100%-2rem))] border-t border-line py-16 sm:py-20";

/**
 * Fully static (ISR): every data source is a cookieless public query,
 * so the complete page prerenders to plain HTML that renders instantly
 * with or without JavaScript — no Suspense holes streamed via inline
 * scripts. Regenerated hourly so admin edits appear without redeploy.
 * Signed-in identity is resolved by /api/inquiries at submit time.
 */
export const revalidate = 3600;

export default async function HomePage() {
  const [projects, services] = await Promise.all([getPublishedProjects(), getActiveServices()]);

  return (
    <>
      {/* Hero */}
      <section id="top" className="mx-auto w-[min(1120px,calc(100%-2rem))] py-14 sm:py-20">
        <div className="grid items-center gap-12 lg:grid-cols-2">
          <div>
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
              I design visual identities and build websites, browser tools and interactive
              experiences. Thoughtful design, careful development and ideas that work.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <a href="#work" className={buttonVariants({ size: "lg" })}>
                Explore my work <ArrowRight className="size-4" aria-hidden="true" />
              </a>
              <a href="#contact" className={buttonVariants({ variant: "secondary", size: "lg" })}>
                Get in touch
              </a>
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-md lg:max-w-none">
            <div
              aria-hidden="true"
              className="absolute inset-0 translate-x-4 translate-y-4 rounded-2xl border border-gold/40"
            />
            <div className="relative aspect-[4/5] overflow-hidden rounded-2xl border border-line">
              <Image
                src="/brand/portrait.webp"
                alt="Reyyan Abbas in the official black and gold branded portrait"
                fill
                priority
                sizes="(max-width: 1024px) 448px, 540px"
                className="object-cover"
              />
            </div>
            <p className="mt-4 flex items-center justify-center gap-3 font-mono text-[11px] tracking-[0.2em] text-muted uppercase">
              <span>Reyyan Graphix Designz</span>
              <span aria-hidden="true" className="text-gold">
                ·
              </span>
              <span>Pakistan</span>
            </p>
          </div>
        </div>
      </section>

      {/* Selected work */}
      <section id="work" aria-labelledby="work-title" className={sectionWrap}>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="font-mono text-xs tracking-[0.2em] text-gold uppercase">Portfolio</p>
            <h2 id="work-title" className="mt-3 text-4xl font-bold tracking-tight">
              Selected work<span className="text-gold">.</span>
            </h2>
          </div>
          <p className="max-w-sm text-sm text-muted">
            Real projects, live demos and the source code behind them.
          </p>
        </div>

        {projects.length === 0 ? (
          <p className="mt-8 rounded-xl border border-dashed border-line bg-surface p-8 text-center text-muted">
            New projects are being polished — check back soon.
          </p>
        ) : (
          <div className="mt-10 grid gap-6 sm:grid-cols-2">
            {projects.map((project) => (
              <article
                key={project.id}
                className="group flex flex-col overflow-hidden rounded-xl border border-line bg-surface transition-colors hover:border-gold/50"
              >
                <Link href={`/projects/${project.slug}`} className="relative block h-52 shrink-0">
                  {project.image_url ? (
                    <Image
                      src={project.image_url}
                      alt={project.image_alt ?? project.title}
                      fill
                      sizes="(max-width: 640px) 100vw, 540px"
                      className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                    />
                  ) : (
                    <span className="flex h-full items-center justify-center bg-raised font-mono text-xs tracking-[0.2em] text-muted uppercase">
                      {project.category ?? "Project"}
                    </span>
                  )}
                </Link>
                <div className="flex flex-1 flex-col p-5">
                  {project.category ? (
                    <p className="font-mono text-[11px] tracking-[0.2em] text-gold uppercase">
                      {project.category}
                    </p>
                  ) : null}
                  <h3 className="mt-2 text-xl font-bold tracking-tight">
                    <Link
                      href={`/projects/${project.slug}`}
                      className="transition-colors hover:text-gold"
                    >
                      {project.title}
                    </Link>
                  </h3>
                  {project.description ? (
                    <p className="mt-2 line-clamp-3 flex-1 text-sm leading-relaxed text-muted">
                      {project.description}
                    </p>
                  ) : (
                    <span className="flex-1" />
                  )}
                  <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm font-semibold">
                    <Link
                      href={`/projects/${project.slug}`}
                      className="inline-flex items-center gap-1.5 text-gold hover:text-gold-hover"
                    >
                      View project <ArrowRight className="size-4" aria-hidden="true" />
                    </Link>
                    {project.link_url ? (
                      <a
                        href={project.link_url}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 text-muted hover:text-ink"
                      >
                        Live demo <ArrowUpRight className="size-4" aria-hidden="true" />
                      </a>
                    ) : null}
                    {project.repo_url ? (
                      <a
                        href={project.repo_url}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 text-muted hover:text-ink"
                      >
                        GitHub <ArrowUpRight className="size-4" aria-hidden="true" />
                      </a>
                    ) : null}
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* About */}
      <section id="about" aria-labelledby="about-title" className={sectionWrap}>
        <div className="grid gap-10 lg:grid-cols-2">
          <div>
            <p className="font-mono text-xs tracking-[0.2em] text-gold uppercase">The studio</p>
            <h2 id="about-title" className="mt-3 text-4xl font-bold tracking-tight">
              Behind the work<span className="text-gold">.</span>
            </h2>
          </div>
          <div>
            <p className="leading-relaxed text-ink/90">
              Assalam-u-Alaikum! I&apos;m {BRAND.owner}, the creator behind {BRAND.name}.
            </p>
            <p className="mt-4 leading-relaxed text-muted">
              My work combines web development, graphic design and creative automation. I like
              experimenting with new ideas and turning them into useful things that people can
              actually try.
            </p>
            <p className="mt-4 leading-relaxed text-muted">
              I also work on digital content and YouTube design. You can find more of my code and
              experiments on GitHub.
            </p>
            <div className="mt-6 flex flex-wrap gap-2">
              {["Based in Pakistan", "Working worldwide", "Design · Web · AI tools"].map((chip) => (
                <span
                  key={chip}
                  className="rounded-full border border-line px-3.5 py-1.5 text-xs font-medium text-muted"
                >
                  {chip}
                </span>
              ))}
            </div>
            <a
              href={BRAND.github}
              target="_blank"
              rel="noreferrer"
              className="mt-6 inline-flex items-center gap-1.5 font-semibold text-gold hover:text-gold-hover"
            >
              See my GitHub profile <ArrowUpRight className="size-4" aria-hidden="true" />
            </a>
          </div>
        </div>
      </section>

      {/* Services */}
      <section id="services" aria-labelledby="services-title" className={sectionWrap}>
        <p className="font-mono text-xs tracking-[0.2em] text-gold uppercase">What I do</p>
        <h2 id="services-title" className="mt-3 text-4xl font-bold tracking-tight">
          Services<span className="text-gold">.</span>
        </h2>

        {services.length === 0 ? (
          <p className="mt-8 rounded-xl border border-dashed border-line bg-surface p-8 text-center text-muted">
            Service details are on the way — message me about your idea below.
          </p>
        ) : (
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {services.map((service, index) => (
              <article key={service.id} className="rounded-xl border border-line bg-surface p-6">
                <p className="font-mono text-xs text-gold">0{index + 1}</p>
                <h3 className="mt-3 text-xl font-bold tracking-tight">{service.name}</h3>
                {service.description ? (
                  <p className="mt-2 text-sm leading-relaxed text-muted">{service.description}</p>
                ) : null}
              </article>
            ))}
          </div>
        )}

        <a
          href="#contact"
          className="mt-8 inline-flex items-center gap-1.5 font-semibold text-gold hover:text-gold-hover"
        >
          Start with a free consultation <ArrowRight className="size-4" aria-hidden="true" />
        </a>
      </section>

      {/* Channel */}
      <section aria-labelledby="channels-title" className={sectionWrap}>
        <div className="rounded-2xl border border-line bg-surface p-6 sm:p-8">
          <p className="font-mono text-xs tracking-[0.2em] text-gold uppercase">Also creating</p>
          <div className="mt-3 flex flex-wrap items-start justify-between gap-6">
            <div className="max-w-xl">
              <h2 id="channels-title" className="text-2xl font-bold tracking-tight">
                {CHANNEL.name}
                <span className="ml-3 align-middle font-mono text-sm font-normal text-muted">
                  {CHANNEL.handle}
                </span>
              </h2>
              <p className="mt-2 leading-relaxed text-muted">{CHANNEL.desc}</p>
            </div>
            <a
              href={CHANNEL.url}
              target="_blank"
              rel="noreferrer"
              className={buttonVariants({ variant: "secondary" })}
            >
              Visit channel <ArrowUpRight className="size-4" aria-hidden="true" />
            </a>
          </div>
        </div>
      </section>

      {/* Contact */}
      <section id="contact" aria-labelledby="contact-title" className={sectionWrap}>
        <div className="grid gap-10 lg:grid-cols-5">
          <div className="lg:col-span-2">
            <p className="font-mono text-xs tracking-[0.2em] text-gold uppercase">Contact</p>
            <h2 id="contact-title" className="mt-3 text-4xl font-bold tracking-tight">
              Tell me about your project<span className="text-gold">.</span>
            </h2>
            <p className="mt-4 leading-relaxed text-muted">
              Send a few sentences about what you need — I&apos;ll reply with next steps and a fair
              quote. Prefer an account?{" "}
              <Link href="/signup" className="font-semibold text-gold hover:text-gold-hover">
                Sign up
              </Link>{" "}
              and your inquiries will be tracked in your dashboard.
            </p>
            <ul className="mt-8 flex flex-col gap-4 text-sm">
              <li>
                <span className="block font-mono text-[11px] tracking-[0.2em] text-muted uppercase">
                  Email
                </span>
                <a
                  href={`mailto:${BRAND.email}`}
                  className="mt-1 inline-block font-medium break-all hover:text-gold"
                >
                  {BRAND.email}
                </a>
              </li>
              <li>
                <span className="block font-mono text-[11px] tracking-[0.2em] text-muted uppercase">
                  WhatsApp
                </span>
                <a
                  href={BRAND.whatsapp}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-1 inline-block font-medium hover:text-gold"
                >
                  {BRAND.phone} ↗
                </a>
              </li>
              <li>
                <span className="block font-mono text-[11px] tracking-[0.2em] text-muted uppercase">
                  Socials
                </span>
                <span className="mt-1 flex gap-5">
                  <a
                    href={BRAND.github}
                    target="_blank"
                    rel="noreferrer"
                    className="font-medium hover:text-gold"
                  >
                    GitHub ↗
                  </a>
                  <a
                    href={BRAND.instagram}
                    target="_blank"
                    rel="noreferrer"
                    className="font-medium hover:text-gold"
                  >
                    Instagram ↗
                  </a>
                </span>
              </li>
            </ul>
          </div>

          <div className="rounded-2xl border border-line bg-surface p-5 sm:p-7 lg:col-span-3">
            <ContactForm services={services} user={null} />
          </div>
        </div>
      </section>

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />
    </>
  );
}
