"use client";

import { useState, type FormEvent } from "react";
import { CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/components/ui/toast";
import { BRAND } from "@/lib/content";
import { inquirySchema } from "@/lib/validations";

interface ContactFormProps {
  services: { id: string; name: string }[];
  /** When set, the form sends as the signed-in user and hides identity fields. */
  user?: { displayName: string | null; email: string } | null;
}

const selectClassName =
  "h-11 w-full rounded-md border border-line bg-surface px-3 text-sm text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold";

/**
 * Public inquiry form → POST /api/inquiries (src/app/api/inquiries).
 * Guests supply name+email; signed-in users inherit their profile identity.
 */
export function ContactForm({ services, user }: ContactFormProps) {
  const { toast } = useToast();
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    const form = event.currentTarget;
    const data = new FormData(form);
    const payload = {
      name: String(data.get("name") ?? ""),
      email: String(data.get("email") ?? ""),
      phone: String(data.get("phone") ?? ""),
      service: String(data.get("service") ?? ""),
      budget: String(data.get("budget") ?? ""),
      message: String(data.get("message") ?? ""),
    };

    const parsed = inquirySchema.safeParse(payload);
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Please check the form.");
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch("/api/inquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const result = (await response.json().catch(() => ({}))) as { error?: string };
      if (!response.ok) {
        setError(result.error ?? "Something went wrong. Please try again.");
        toast({ title: "Could not send", description: result.error, variant: "error" });
        return;
      }
      form.reset();
      setSent(true);
      toast({
        title: "Inquiry sent",
        description: "Thank you — I'll get back to you within a day.",
        variant: "success",
      });
    } catch {
      setError("Network error. Please check your connection and try again.");
    } finally {
      setSubmitting(false);
    }
  }

  if (sent) {
    return (
      <div
        className="rounded-lg border border-success/40 bg-success/10 p-6 text-center"
        role="status"
      >
        <CheckCircle2 className="mx-auto size-10 text-success" aria-hidden="true" />
        <h3 className="mt-4 text-xl font-bold">Message received!</h3>
        <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-muted">
          JazakAllah khair — your inquiry is in my inbox. I usually reply within a day
          {user ? "; watch your dashboard for status updates." : " by email."}
        </p>
        <Button type="button" variant="secondary" className="mt-5" onClick={() => setSent(false)}>
          Send another message
        </Button>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-5" noValidate>
      {error ? (
        <p
          role="alert"
          className="rounded-md border border-error/40 bg-error/10 px-4 py-3 text-sm text-error"
        >
          {error}
        </p>
      ) : null}

      {user ? (
        <p className="rounded-md border border-line bg-paper px-4 py-3 text-sm text-muted">
          Sending as{" "}
          <span className="font-semibold text-ink">{user.displayName ?? user.email}</span> (
          {user.email}) — this inquiry will appear in your dashboard.
        </p>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2">
          <div className="flex flex-col gap-2">
            <Label htmlFor="inquiry-name">Your name *</Label>
            <Input
              id="inquiry-name"
              name="name"
              type="text"
              autoComplete="name"
              required
              placeholder="Your name"
            />
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="inquiry-email">Email *</Label>
            <Input
              id="inquiry-email"
              name="email"
              type="email"
              autoComplete="email"
              required
              placeholder="you@example.com"
            />
          </div>
        </div>
      )}

      <div className="grid gap-5 sm:grid-cols-2">
        <div className="flex flex-col gap-2">
          <Label htmlFor="inquiry-phone">Phone / WhatsApp</Label>
          <Input
            id="inquiry-phone"
            name="phone"
            type="tel"
            autoComplete="tel"
            placeholder="+92 …"
          />
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="inquiry-budget">Budget (optional)</Label>
          <Input id="inquiry-budget" name="budget" type="text" placeholder="e.g. PKR 50k–100k" />
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="inquiry-service">I need help with</Label>
        <select id="inquiry-service" name="service" className={selectClassName} defaultValue="">
          <option value="">Select a service…</option>
          {services.map((service) => (
            <option key={service.id} value={service.name}>
              {service.name}
            </option>
          ))}
          <option value="Something else">Something else</option>
        </select>
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="inquiry-message">Tell me about your project *</Label>
        <Textarea
          id="inquiry-message"
          name="message"
          rows={6}
          required
          placeholder="What would you like to build? Timelines, references, links — anything that helps."
        />
        <p className="text-xs text-muted">
          A few sentences is plenty to reply with next steps and a quote.
        </p>
      </div>

      <Button type="submit" size="lg" disabled={submitting} className="w-full sm:w-auto">
        {submitting ? "Sending…" : "Send inquiry →"}
      </Button>

      <p className="text-sm text-muted">
        Prefer chat?{" "}
        <a
          href={BRAND.whatsapp}
          target="_blank"
          rel="noreferrer"
          className="font-semibold text-gold hover:text-gold-hover"
        >
          Message me on WhatsApp ↗
        </a>
      </p>
    </form>
  );
}
