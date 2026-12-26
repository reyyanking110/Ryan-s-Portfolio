import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { ServiceForm } from "@/components/features/admin-forms";
import { requireAdmin } from "@/lib/auth";
import { getServiceById } from "@/lib/data/services";

export const metadata: Metadata = { title: "Edit service" };

export default async function EditServicePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  await requireAdmin(`/admin/services/${id}/edit`);

  const service = await getServiceById(id);
  if (!service) notFound();

  return (
    <div className="flex flex-col gap-6">
      <div>
        <Link
          href="/admin/services"
          className="inline-flex items-center gap-2 text-sm font-medium text-muted transition-colors hover:text-gold"
        >
          <ArrowLeft className="size-4" aria-hidden="true" /> All services
        </Link>
        <h1 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">
          Edit service<span className="text-gold">.</span>
        </h1>
      </div>
      <section
        className="rounded-xl border border-line bg-surface p-5 sm:p-6"
        aria-label="Service details"
      >
        <ServiceForm service={service} />
      </section>
    </div>
  );
}
