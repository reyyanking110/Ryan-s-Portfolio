import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { PROJECT_TECH } from "@/lib/content";
import { getProjectBySlug, getPublishedProjects } from "@/lib/data/projects";
import { cn } from "@/lib/utils";

/** Prerender every published project (ISR hourly): complete HTML, no JS needed. */
export const revalidate = 3600;

export async function generateStaticParams() {
  const projects = await getPublishedProjects();
  return projects.map((project) => ({ slug: project.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const project = await getProjectBySlug(slug);
  if (!project) return { title: "Project not found" };
  const url = `https://ryangraphix.vercel.app/projects/${slug}`;
  const images = project.image_url
    ? [{ url: project.image_url, alt: project.image_alt ?? project.title }]
    : undefined;
  return {
    title: project.title,
    description: project.description ?? undefined,
    alternates: { canonical: `/projects/${slug}` },
    openGraph: {
      title: project.title,
      description: project.description ?? undefined,
      url,
      type: "website",
      images,
    },
    twitter: {
      card: "summary_large_image",
      title: project.title,
      description: project.description ?? undefined,
      images: project.image_url ? [project.image_url] : undefined,
    },
  };
}

export default async function ProjectPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const project = await getProjectBySlug(slug);
  if (!project) notFound();
  const tech: readonly string[] = PROJECT_TECH[slug] ?? [];

  return (
    <article className="mx-auto w-[min(1120px,calc(100%-2rem))] py-12 sm:py-16">
      <Link
        href="/#work"
        className="inline-flex items-center gap-2 text-sm font-medium text-muted transition-colors hover:text-gold"
      >
        <ArrowLeft className="size-4" aria-hidden="true" /> All work
      </Link>

      {project.category ? (
        <p className="mt-8 font-mono text-xs tracking-[0.2em] text-gold uppercase">
          {project.category}
        </p>
      ) : null}
      <h1 className="mt-3 text-4xl font-bold tracking-tight sm:text-5xl">
        {project.title}
        <span className="text-gold">.</span>
      </h1>

      {project.image_url ? (
        <div className="relative mt-8 aspect-[16/9] overflow-hidden rounded-2xl border border-line">
          <Image
            src={project.image_url}
            alt={project.image_alt ?? project.title}
            fill
            priority
            sizes="(max-width: 1120px) 100vw, 1120px"
            className="object-cover"
          />
        </div>
      ) : null}

      {project.description ? (
        <p className="mt-8 max-w-3xl text-lg leading-relaxed whitespace-pre-wrap text-ink/90">
          {project.description}
        </p>
      ) : null}

      {tech.length > 0 ? (
        <div className="mt-8">
          <h2 className="font-mono text-xs tracking-[0.2em] text-gold uppercase">Built with</h2>
          <ul className="mt-3 flex flex-wrap gap-2" aria-label="Technologies used">
            {tech.map((item) => (
              <li
                key={item}
                className="rounded-full border border-line bg-surface px-3.5 py-1.5 text-xs font-medium text-muted"
              >
                {item}
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      <div className="mt-8 flex flex-wrap gap-3">
        {project.link_url ? (
          <a
            href={project.link_url}
            target="_blank"
            rel="noreferrer"
            className={buttonVariants({ size: "lg" })}
          >
            Live demo <ArrowUpRight className="size-4" aria-hidden="true" />
          </a>
        ) : null}
        {project.repo_url ? (
          <a
            href={project.repo_url}
            target="_blank"
            rel="noreferrer"
            className={buttonVariants({ variant: "secondary", size: "lg" })}
          >
            View source <ArrowUpRight className="size-4" aria-hidden="true" />
          </a>
        ) : null}
      </div>

      <div className="mt-14 flex flex-col items-start justify-between gap-5 rounded-2xl border border-line bg-surface p-6 sm:flex-row sm:items-center sm:p-8">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">
            Want something like this<span className="text-gold">?</span>
          </h2>
          <p className="mt-1 text-muted">Tell me about your idea — first consultation is free.</p>
        </div>
        <Link href="/#contact" className={cn(buttonVariants({ size: "lg" }), "shrink-0")}>
          Start a project <ArrowRight className="size-4" aria-hidden="true" />
        </Link>
      </div>
    </article>
  );
}
