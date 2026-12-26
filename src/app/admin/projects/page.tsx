import type { Metadata } from "next";
import Link from "next/link";
import { Plus } from "lucide-react";
import { deleteProjectAction } from "@/app/admin/actions";
import { ConfirmDeleteButton } from "@/components/features/admin-forms";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { requireAdmin } from "@/lib/auth";
import { getAllProjects } from "@/lib/data/projects";

export const metadata: Metadata = { title: "Admin projects" };

export default async function AdminProjectsPage() {
  await requireAdmin("/admin/projects");
  const projects = await getAllProjects();

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-mono text-xs tracking-[0.2em] text-gold uppercase">Admin</p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">
            Projects<span className="text-gold">.</span>
          </h1>
          <p className="mt-2 text-muted">Published projects appear on the homepage work grid.</p>
        </div>
        <Link href="/admin/projects/new" className={buttonVariants()}>
          <Plus className="size-4" aria-hidden="true" /> New project
        </Link>
      </div>

      {projects.length === 0 ? (
        <div className="rounded-xl border border-dashed border-line bg-surface p-10 text-center">
          <p className="font-semibold">No projects yet</p>
          <p className="mx-auto mt-2 max-w-sm text-sm text-muted">
            Create your first project — drafts stay hidden until you publish.
          </p>
        </div>
      ) : (
        <ul className="flex flex-col gap-3">
          {projects.map((project) => (
            <li
              key={project.id}
              className="flex flex-wrap items-center gap-3 rounded-xl border border-line bg-surface p-4 sm:p-5"
            >
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="font-semibold">{project.title}</span>
                  <Badge variant={project.published ? "success" : "outline"}>
                    {project.published ? "Published" : "Draft"}
                  </Badge>
                </div>
                <p className="mt-1 truncate font-mono text-xs text-muted">
                  /projects/{project.slug} · sort {project.sort_order}
                </p>
              </div>
              <Link
                href={`/admin/projects/${project.id}/edit`}
                className={buttonVariants({ variant: "outline", size: "sm" })}
              >
                Edit
              </Link>
              <form action={deleteProjectAction}>
                <input type="hidden" name="id" value={project.id} />
                <ConfirmDeleteButton
                  label="Delete"
                  confirmMessage={`Delete “${project.title}”? It will disappear from the site.`}
                />
              </form>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
