import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { ServiceForm } from "@/components/features/admin-forms";
import { requireAdmin } from "@/lib/auth";

export const metadata: Metadata = { title: "New service" };

export default async function NewServicePage() {
  await requireAdmin("/admin/services/new");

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
          New service<span className="text-gold">.</span>
        </h1>
      </div>
      <section
        className="rounded-xl border border-line bg-surface p-5 sm:p-6"
        aria-label="Service details"
      >
        <ServiceForm />
      </section>
    </div>
  );
}
