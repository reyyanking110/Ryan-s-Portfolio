import type { Metadata } from "next";
import Link from "next/link";
import { Plus } from "lucide-react";
import { deleteServiceAction } from "@/app/admin/actions";
import { ConfirmDeleteButton } from "@/components/features/admin-forms";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { requireAdmin } from "@/lib/auth";
import { getAllServices } from "@/lib/data/services";

export const metadata: Metadata = { title: "Admin services" };

export default async function AdminServicesPage() {
  await requireAdmin("/admin/services");
  const services = await getAllServices();

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-mono text-xs tracking-[0.2em] text-gold uppercase">Admin</p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">
            Services<span className="text-gold">.</span>
          </h1>
          <p className="mt-2 text-muted">
            Active services appear on the homepage and in the inquiry form.
          </p>
        </div>
        <Link href="/admin/services/new" className={buttonVariants()}>
          <Plus className="size-4" aria-hidden="true" /> New service
        </Link>
      </div>

      {services.length === 0 ? (
        <div className="rounded-xl border border-dashed border-line bg-surface p-10 text-center">
          <p className="font-semibold">No services yet</p>
          <p className="mx-auto mt-2 max-w-sm text-sm text-muted">
            Add your first offering — clients pick from this list when they inquire.
          </p>
        </div>
      ) : (
        <ul className="flex flex-col gap-3">
          {services.map((service) => (
            <li
              key={service.id}
              className="flex flex-wrap items-center gap-3 rounded-xl border border-line bg-surface p-4 sm:p-5"
            >
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="font-semibold">{service.name}</span>
                  <Badge variant={service.active ? "success" : "outline"}>
                    {service.active ? "Active" : "Inactive"}
                  </Badge>
                </div>
                {service.description ? (
                  <p className="mt-1 truncate text-sm text-muted">{service.description}</p>
                ) : null}
                <p className="mt-1 font-mono text-xs text-muted">sort {service.sort_order}</p>
              </div>
              <Link
                href={`/admin/services/${service.id}/edit`}
                className={buttonVariants({ variant: "outline", size: "sm" })}
              >
                Edit
              </Link>
              <form action={deleteServiceAction}>
                <input type="hidden" name="id" value={service.id} />
                <ConfirmDeleteButton
                  label="Delete"
                  confirmMessage={`Delete service “${service.name}”?`}
                />
              </form>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
