import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { ProjectForm } from "@/components/features/admin-forms";
import { requireAdmin } from "@/lib/auth";

export const metadata: Metadata = { title: "New project" };

export default async function NewProjectPage() {
  await requireAdmin("/admin/projects/new");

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
          New project<span className="text-gold">.</span>
        </h1>
      </div>
      <section
        className="rounded-xl border border-line bg-surface p-5 sm:p-6"
        aria-label="Project details"
      >
        <ProjectForm />
      </section>
    </div>
  );
}
