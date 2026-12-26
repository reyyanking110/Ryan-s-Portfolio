import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Inbox } from "lucide-react";
import { InquiryRealtime } from "@/components/features/inquiry-realtime";
import { StatusBadge } from "@/components/features/status-badge";
import { requireAdmin } from "@/lib/auth";
import { getAllInquiries, type InquiryStatus } from "@/lib/data/inquiries";
import { INQUIRY_STATUSES, INQUIRY_STATUS_LABELS } from "@/lib/validations";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Admin inbox" };

function formatDate(value: string) {
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(value));
}

export default async function AdminInboxPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  await requireAdmin("/admin");
  const { status } = await searchParams;
  const activeFilter: InquiryStatus | "all" =
    status && (INQUIRY_STATUSES as readonly string[]).includes(status)
      ? (status as InquiryStatus)
      : "all";

  const all = await getAllInquiries("all");
  const visible = activeFilter === "all" ? all : all.filter((i) => i.status === activeFilter);

  const counts = new Map<InquiryStatus, number>();
  for (const inquiry of all) {
    counts.set(inquiry.status, (counts.get(inquiry.status) ?? 0) + 1);
  }

  const chipClass = (active: boolean) =>
    cn(
      "inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-sm font-medium transition-colors",
      active
        ? "border-gold bg-gold text-gold-ink"
        : "border-line text-muted hover:border-gold hover:text-ink",
    );

  return (
    <div className="flex flex-col gap-6">
      <InquiryRealtime />
      <div>
        <p className="font-mono text-xs tracking-[0.2em] text-gold uppercase">Admin</p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">
          Inbox<span className="text-gold">.</span>
        </h1>
        <p className="mt-2 text-muted">
          Every inquiry — guest and signed-in — newest first. New messages appear live.
        </p>
      </div>

      <nav aria-label="Filter by status" className="flex gap-2 overflow-x-auto pb-1">
        <Link
          href="/admin"
          className={chipClass(activeFilter === "all")}
          aria-current={activeFilter === "all" ? "page" : undefined}
        >
          All <span className="font-mono text-xs">({all.length})</span>
        </Link>
        {INQUIRY_STATUSES.map((s) => (
          <Link
            key={s}
            href={`/admin?status=${s}`}
            className={chipClass(activeFilter === s)}
            aria-current={activeFilter === s ? "page" : undefined}
          >
            {INQUIRY_STATUS_LABELS[s]}{" "}
            <span className="font-mono text-xs">({counts.get(s) ?? 0})</span>
          </Link>
        ))}
      </nav>

      {visible.length === 0 ? (
        <div className="rounded-xl border border-dashed border-line bg-surface p-10 text-center">
          <Inbox className="mx-auto size-10 text-muted" aria-hidden="true" />
          <p className="mt-4 font-semibold">
            {activeFilter === "all"
              ? "No inquiries yet"
              : `No ${INQUIRY_STATUS_LABELS[activeFilter].toLowerCase()} inquiries`}
          </p>
          <p className="mx-auto mt-2 max-w-sm text-sm text-muted">
            {activeFilter === "all"
              ? "When someone sends the contact form, it lands here instantly."
              : "Try a different filter — new submissions arrive here live."}
          </p>
        </div>
      ) : (
        <ul className="flex flex-col gap-3">
          {visible.map((inquiry) => (
            <li key={inquiry.id}>
              <Link
                href={`/admin/inquiries/${inquiry.id}`}
                className="group flex items-center gap-4 rounded-xl border border-line bg-surface p-4 transition-colors hover:border-gold/50 sm:p-5"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="font-semibold text-ink group-hover:text-gold">
                      {inquiry.service ?? "Project inquiry"}
                    </span>
                    <StatusBadge status={inquiry.status} />
                    {inquiry.user_id ? (
                      <span className="rounded-full bg-white/10 px-2 py-0.5 text-[11px] font-semibold text-muted">
                        Account
                      </span>
                    ) : (
                      <span className="rounded-full border border-line px-2 py-0.5 text-[11px] font-semibold text-muted">
                        Guest
                      </span>
                    )}
                  </div>
                  <p className="mt-1 truncate text-sm text-muted">
                    <span className="font-medium text-ink/80">{inquiry.name ?? inquiry.email}</span>
                    {" · "}
                    {inquiry.message}
                  </p>
                  <p className="mt-2 text-xs text-muted">
                    {formatDate(inquiry.created_at)}
                    {inquiry.budget ? ` · Budget ${inquiry.budget}` : ""}
                  </p>
                </div>
                <ArrowRight
                  className="size-5 shrink-0 text-muted transition-all group-hover:translate-x-1 group-hover:text-gold"
                  aria-hidden="true"
                />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
