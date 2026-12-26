import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { ProjectForm } from "@/components/features/admin-forms";
import { requireAdmin } from "@/lib/auth";
import { getProjectById } from "@/lib/data/projects";

export const metadata: Metadata = { title: "Edit project" };

export default async function EditProjectPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  await requireAdmin(`/admin/projects/${id}/edit`);

  const project = await getProjectById(id);
  if (!project) notFound();

  return (
    <div className="flex flex-col gap-6">
      <div>
        <Link
          href="/admin/projects"
          className="inline-flex items-center gap-2 text-sm font-medium text-muted transition-colors hover:text-gold"
        >
          <ArrowLeft className="size-4" aria-hidden="true" /> All projects
        </Link>
        <h1 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">
          Edit project<span className="text-gold">.</span>
        </h1>
        <p className="mt-1 font-mono text-xs text-muted">/projects/{project.slug}</p>
      </div>
      <section
        className="rounded-xl border border-line bg-surface p-5 sm:p-6"
        aria-label="Project details"
      >
        <ProjectForm project={project} />
      </section>
    </div>
  );
}
