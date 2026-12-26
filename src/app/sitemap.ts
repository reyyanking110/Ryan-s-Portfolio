import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/content";
import { getPublishedProjects } from "@/lib/data/projects";

/**
 * Dynamic sitemap: homepage + every published project detail page
 * (auth/admin/private routes deliberately excluded). Regenerated with
 * the hourly ISR cycle of the underlying public queries; falls back to
 * seed content if the database is unreachable.
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const projects = await getPublishedProjects();

  return [
    {
      url: `${SITE_URL}/`,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 1,
    },
    ...projects.map((project) => ({
      url: `${SITE_URL}/projects/${project.slug}`,
      lastModified: new Date(project.updated_at),
      changeFrequency: "monthly" as const,
      priority: 0.8,
    })),
  ];
}
