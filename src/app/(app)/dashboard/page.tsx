import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { ContactForm } from "@/components/features/contact-form";
import { InquiryRealtime } from "@/components/features/inquiry-realtime";
import { StatusBadge } from "@/components/features/status-badge";
import { buttonVariants } from "@/components/ui/button";
import { requireAuth } from "@/lib/auth";
import { getMyInquiries } from "@/lib/data/inquiries";
import { getActiveServices } from "@/lib/data/services";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Dashboard" };

const ACTIVE_STATUSES = ["new", "in_discussion", "quoted", "in_progress"];

function formatDate(value: string) {
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(value));
}

export default async function DashboardPage() {
  const { user, profile } = await requireAuth("/dashboard");
  const [inquiries, services] = await Promise.all([getMyInquiries(user.id), getActiveServices()]);

  const firstName = (profile?.display_name ?? user.email ?? "there").split(" ")[0];
  const activeCount = inquiries.filter((i) => ACTIVE_STATUSES.includes(i.status)).length;
  const completedCount = inquiries.filter((i) => i.status === "completed").length;

  const stats = [
    { label: "Total inquiries", value: inquiries.length },
    { label: "Active", value: activeCount },
    { label: "Completed", value: completedCount },
  ];

  return (
    <div className="flex flex-col gap-8">
      <InquiryRealtime />
      <div>
        <p className="font-mono text-xs tracking-[0.2em] text-gold uppercase">My projects</p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">
          Assalam-u-Alaikum, {firstName}
          <span className="text-gold">.</span>
        </h1>
        <p className="mt-2 text-muted">
          Follow every inquiry from first message to final delivery. Status changes appear here in
          real time.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        {stats.map((stat) => (
          <div key={stat.label} className="rounded-xl border border-line bg-surface p-5">
            <p className="font-mono text-xs tracking-[0.18em] text-muted uppercase">{stat.label}</p>
            <p className="mt-2 text-3xl font-bold">{stat.value}</p>
          </div>
        ))}
      </div>

      <section aria-labelledby="your-inquiries">
        <h2 id="your-inquiries" className="text-xl font-bold tracking-tight">
          Your inquiries
        </h2>
        {inquiries.length === 0 ? (
          <div className="mt-4 rounded-xl border border-dashed border-line bg-surface p-8 text-center">
            <p className="font-semibold">No inquiries yet</p>
            <p className="mx-auto mt-2 max-w-sm text-sm text-muted">
              Tell me what you&apos;d like to build below — it lands in my inbox and shows up here
              for tracking.
            </p>
            <a href="#new-inquiry" className={cn(buttonVariants(), "mt-5")}>
              Start an inquiry ↓
            </a>
          </div>
        ) : (
          <ul className="mt-4 flex flex-col gap-3">
            {inquiries.map((inquiry) => (
              <li key={inquiry.id}>
                <Link
                  href={`/dashboard/inquiries/${inquiry.id}`}
                  className="group flex items-center gap-4 rounded-xl border border-line bg-surface p-4 transition-colors hover:border-gold/50 sm:p-5"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className="font-semibold text-ink group-hover:text-gold">
                        {inquiry.service ?? "Project inquiry"}
                      </span>
                      <StatusBadge status={inquiry.status} />
                    </div>
                    <p className="mt-1 truncate text-sm text-muted">{inquiry.message}</p>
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
      </section>

      <section
        id="new-inquiry"
        aria-labelledby="new-inquiry-title"
        className="scroll-mt-24 rounded-xl border border-line bg-surface p-5 sm:p-6"
      >
        <h2 id="new-inquiry-title" className="text-xl font-bold tracking-tight">
          Start a new inquiry
        </h2>
        <p className="mt-1 text-sm text-muted">
          Describe the project — I&apos;ll reply with next steps and a quote.
        </p>
        <div className="mt-6">
          <ContactForm
            services={services}
            user={{ displayName: profile?.display_name ?? null, email: user.email ?? "" }}
          />
        </div>
      </section>
    </div>
  );
}
