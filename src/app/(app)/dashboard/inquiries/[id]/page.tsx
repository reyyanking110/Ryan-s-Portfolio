import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { InquiryRealtime } from "@/components/features/inquiry-realtime";
import { StatusBadge } from "@/components/features/status-badge";
import { requireAuth } from "@/lib/auth";
import { getInquiryById, getStatusHistory } from "@/lib/data/inquiries";
import { INQUIRY_STATUS_LABELS } from "@/lib/validations";

export const metadata: Metadata = { title: "Inquiry details" };

function formatDate(value: string) {
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(value));
}

function formatDateTime(value: string) {
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(value));
}

export default async function InquiryDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { user, profile } = await requireAuth(`/dashboard/inquiries/${id}`);

  const inquiry = await getInquiryById(id);
  if (!inquiry || (inquiry.user_id !== user.id && profile?.role !== "admin")) {
    notFound();
  }

  const history = await getStatusHistory(id);

  const meta = [
    { label: "Service", value: inquiry.service ?? "—" },
    { label: "Budget", value: inquiry.budget ?? "—" },
    { label: "Email", value: inquiry.email ?? user.email ?? "—" },
    { label: "Phone", value: inquiry.phone ?? "—" },
    { label: "Submitted", value: formatDate(inquiry.created_at) },
  ];

  return (
    <div className="flex flex-col gap-6">
      <InquiryRealtime inquiryId={id} />
      <div>
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-2 text-sm font-medium text-muted transition-colors hover:text-gold"
        >
          <ArrowLeft className="size-4" aria-hidden="true" /> Back to dashboard
        </Link>
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <h1 className="text-3xl font-bold tracking-tight">
            {inquiry.service ?? "Project inquiry"}
          </h1>
          <StatusBadge status={inquiry.status} />
        </div>
        <p className="mt-1 text-sm text-muted">Submitted {formatDate(inquiry.created_at)}</p>
      </div>

      <section
        aria-labelledby="inquiry-message-title"
        className="rounded-xl border border-line bg-surface p-5 sm:p-6"
      >
        <h2 id="inquiry-message-title" className="text-lg font-bold tracking-tight">
          Your message
        </h2>
        <p className="mt-3 leading-relaxed whitespace-pre-wrap text-ink/90">{inquiry.message}</p>
        <dl className="mt-6 grid gap-4 border-t border-line pt-5 sm:grid-cols-2 lg:grid-cols-3">
          {meta.map((item) => (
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
        aria-labelledby="inquiry-progress-title"
        className="rounded-xl border border-line bg-surface p-5 sm:p-6"
      >
        <h2 id="inquiry-progress-title" className="text-lg font-bold tracking-tight">
          Progress
        </h2>
        {history.length === 0 ? (
          <p className="mt-3 flex items-start gap-2 text-sm text-muted">
            <span aria-hidden="true" className="mt-1.5 size-2.5 shrink-0 rounded-full bg-gold" />
            Received — Reyyan will review and update the status as your project moves forward. This
            page refreshes automatically.
          </p>
        ) : (
          <ol className="relative mt-5 space-y-5 border-l border-line pl-6">
            {history.map((entry) => (
              <li key={entry.id} className="relative">
                <span
                  aria-hidden="true"
                  className="absolute top-1 -left-[29px] size-2.5 rounded-full bg-gold"
                />
                <p className="text-sm font-semibold">
                  {entry.from_status ? `${INQUIRY_STATUS_LABELS[entry.from_status]} → ` : ""}
                  {INQUIRY_STATUS_LABELS[entry.to_status]}
                </p>
                <p className="mt-0.5 text-xs text-muted">{formatDateTime(entry.created_at)}</p>
                {entry.note ? <p className="mt-1 text-sm text-muted">{entry.note}</p> : null}
              </li>
            ))}
          </ol>
        )}
      </section>
    </div>
  );
}
