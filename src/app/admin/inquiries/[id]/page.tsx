import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight, Trash2 } from "lucide-react";
import { deleteInquiryAction } from "@/app/admin/actions";
import { ConfirmDeleteButton, NoteForm, StatusForm } from "@/components/features/admin-forms";
import { InquiryRealtime } from "@/components/features/inquiry-realtime";
import { StatusBadge } from "@/components/features/status-badge";
import { buttonVariants } from "@/components/ui/button";
import { requireAdmin } from "@/lib/auth";
import { getInquiryById, getInquiryNotes, getStatusHistory } from "@/lib/data/inquiries";
import { INQUIRY_STATUS_LABELS } from "@/lib/validations";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Admin inquiry" };

function formatDateTime(value: string) {
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(value));
}

export default async function AdminInquiryPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { user } = await requireAdmin(`/admin/inquiries/${id}`);

  const inquiry = await getInquiryById(id);
  if (!inquiry) notFound();

  const [history, notes] = await Promise.all([getStatusHistory(id), getInquiryNotes(id)]);

  const whatsappHref = inquiry.phone
    ? `https://wa.me/${inquiry.phone.replace(/[^\d]/g, "")}`
    : null;
  const mailHref = inquiry.email
    ? `mailto:${inquiry.email}?subject=${encodeURIComponent(
        `Re: your ${inquiry.service ?? "project"} inquiry — Reyyan Graphix`,
      )}`
    : null;

  const details = [
    { label: "Name", value: inquiry.name ?? "—" },
    { label: "Email", value: inquiry.email ?? "—" },
    { label: "Phone", value: inquiry.phone ?? "—" },
    { label: "Service", value: inquiry.service ?? "—" },
    { label: "Budget", value: inquiry.budget ?? "—" },
    { label: "Submitted", value: formatDateTime(inquiry.created_at) },
  ];

  return (
    <div className="flex flex-col gap-6">
      <InquiryRealtime inquiryId={id} />
      <div>
        <Link
          href="/admin"
          className="inline-flex items-center gap-2 text-sm font-medium text-muted transition-colors hover:text-gold"
        >
          <ArrowLeft className="size-4" aria-hidden="true" /> Back to inbox
        </Link>
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <h1 className="text-3xl font-bold tracking-tight">
            {inquiry.service ?? "Project inquiry"}
          </h1>
          <StatusBadge status={inquiry.status} />
          <span className="rounded-full border border-line px-2.5 py-1 text-xs font-semibold text-muted">
            {inquiry.user_id ? "Signed-in client" : "Guest"}
          </span>
        </div>
        <p className="mt-1 text-sm text-muted">{formatDateTime(inquiry.created_at)}</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="flex flex-col gap-6 lg:col-span-2">
          <section
            className="rounded-xl border border-line bg-surface p-5 sm:p-6"
            aria-labelledby="admin-message-title"
          >
            <h2 id="admin-message-title" className="text-lg font-bold tracking-tight">
              Message
            </h2>
            <p className="mt-3 leading-relaxed whitespace-pre-wrap text-ink/90">
              {inquiry.message}
            </p>
            <dl className="mt-6 grid gap-4 border-t border-line pt-5 sm:grid-cols-2 lg:grid-cols-3">
              {details.map((item) => (
                <div key={item.label}>
                  <dt className="font-mono text-xs tracking-[0.18em] text-muted uppercase">
                    {item.label}
                  </dt>
                  <dd className="mt-1 text-sm font-medium break-words">{item.value}</dd>
                </div>
              ))}
            </dl>
          </section>

          <section
            className="rounded-xl border border-line bg-surface p-5 sm:p-6"
            aria-labelledby="admin-notes-title"
          >
            <h2 id="admin-notes-title" className="text-lg font-bold tracking-tight">
              Internal notes
            </h2>
            {notes.length === 0 ? (
              <p className="mt-3 text-sm text-muted">
                No notes yet. Quotes, drafts and follow-ups live here — clients never see this.
              </p>
            ) : (
              <ul className="mt-4 flex flex-col gap-3">
                {notes.map((note) => (
                  <li key={note.id} className="rounded-lg border border-line bg-paper p-4">
                    <p className="text-sm leading-relaxed whitespace-pre-wrap">{note.body}</p>
                    <p className="mt-2 text-xs text-muted">
                      {note.author_id === user.id ? "You" : "Admin"} ·{" "}
                      {formatDateTime(note.created_at)}
                    </p>
                  </li>
                ))}
              </ul>
            )}
            <div className="mt-6 border-t border-line pt-5">
              <NoteForm inquiryId={id} />
            </div>
          </section>
        </div>

        <div className="flex flex-col gap-6">
          <section
            className="rounded-xl border border-line bg-surface p-5"
            aria-labelledby="admin-status-title"
          >
            <h2 id="admin-status-title" className="text-lg font-bold tracking-tight">
              Pipeline
            </h2>
            <p className="mt-1 text-sm text-muted">
              The client sees this status update live on their dashboard.
            </p>
            <div className="mt-4">
              <StatusForm inquiryId={id} currentStatus={inquiry.status} />
            </div>
          </section>

          <section
            className="rounded-xl border border-line bg-surface p-5"
            aria-labelledby="admin-respond-title"
          >
            <h2 id="admin-respond-title" className="text-lg font-bold tracking-tight">
              Respond
            </h2>
            <div className="mt-4 flex flex-col gap-2.5">
              {mailHref ? (
                <a href={mailHref} className={cn(buttonVariants({ size: "lg" }), "w-full")}>
                  Reply by email <ArrowUpRight className="size-4" aria-hidden="true" />
                </a>
              ) : null}
              {whatsappHref ? (
                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noreferrer"
                  className={cn(buttonVariants({ variant: "secondary", size: "lg" }), "w-full")}
                >
                  WhatsApp client <ArrowUpRight className="size-4" aria-hidden="true" />
                </a>
              ) : null}
              {!mailHref && !whatsappHref ? (
                <p className="text-sm text-muted">No contact details on this inquiry.</p>
              ) : null}
            </div>
          </section>

          <section
            className="rounded-xl border border-line bg-surface p-5"
            aria-labelledby="admin-history-title"
          >
            <h2 id="admin-history-title" className="text-lg font-bold tracking-tight">
              History
            </h2>
            {history.length === 0 ? (
              <p className="mt-3 text-sm text-muted">No status changes yet.</p>
            ) : (
              <ol className="relative mt-4 space-y-4 border-l border-line pl-5">
                {history.map((entry) => (
                  <li key={entry.id} className="relative">
                    <span
                      aria-hidden="true"
                      className="absolute top-1 -left-[25px] size-2.5 rounded-full bg-gold"
                    />
                    <p className="text-sm font-semibold">
                      {entry.from_status ? `${INQUIRY_STATUS_LABELS[entry.from_status]} → ` : ""}
                      {INQUIRY_STATUS_LABELS[entry.to_status]}
                    </p>
                    <p className="mt-0.5 text-xs text-muted">{formatDateTime(entry.created_at)}</p>
                  </li>
                ))}
              </ol>
            )}
          </section>

          <section
            className="rounded-xl border border-error/30 bg-surface p-5"
            aria-labelledby="admin-danger-title"
          >
            <h2 id="admin-danger-title" className="text-lg font-bold tracking-tight text-error">
              Danger zone
            </h2>
            <p className="mt-1 text-sm text-muted">
              Permanently delete this inquiry, its notes and its history.
            </p>
            <form action={deleteInquiryAction} className="mt-4">
              <input type="hidden" name="id" value={id} />
              <ConfirmDeleteButton
                label="Delete inquiry"
                confirmMessage="Delete this inquiry permanently? This cannot be undone."
              />
            </form>
            <p className="mt-3 flex items-center gap-1.5 text-xs text-muted">
              <Trash2 className="size-3.5" aria-hidden="true" /> Action is logged nowhere —
              double-check first.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
