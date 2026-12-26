"use client";

import { useActionState, useEffect, useRef } from "react";
import {
  addInquiryNoteAction,
  saveProjectAction,
  saveServiceAction,
  updateInquiryStatusAction,
  type AdminFormState,
} from "@/app/admin/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/components/ui/toast";
import type { InquiryStatus } from "@/lib/data/inquiries";
import type { Project as ProjectRow } from "@/lib/data/projects";
import type { Service } from "@/lib/data/services";
import { INQUIRY_STATUSES, INQUIRY_STATUS_LABELS } from "@/lib/validations";

const selectClassName =
  "h-11 w-full rounded-md border border-line bg-surface px-3 text-sm text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold";

function ActionError({ error }: { error?: string }) {
  if (!error) return null;
  return (
    <p
      role="alert"
      className="rounded-md border border-error/40 bg-error/10 px-4 py-3 text-sm text-error"
    >
      {error}
    </p>
  );
}

export function StatusForm({
  inquiryId,
  currentStatus,
}: {
  inquiryId: string;
  currentStatus: InquiryStatus;
}) {
  const { toast } = useToast();
  const [state, formAction, pending] = useActionState<AdminFormState, FormData>(
    updateInquiryStatusAction,
    {},
  );

  useEffect(() => {
    if (state?.success) toast({ title: "Status updated", variant: "success" });
  }, [state, toast]);

  return (
    <form action={formAction} className="flex flex-col gap-4">
      <ActionError error={state?.error} />
      <input type="hidden" name="id" value={inquiryId} />
      <div className="flex flex-col gap-2">
        <Label htmlFor="inquiry-status">Pipeline status</Label>
        <select
          id="inquiry-status"
          name="status"
          defaultValue={currentStatus}
          className={selectClassName}
        >
          {INQUIRY_STATUSES.map((status) => (
            <option key={status} value={status}>
              {INQUIRY_STATUS_LABELS[status]}
            </option>
          ))}
        </select>
      </div>
      <Button type="submit" disabled={pending}>
        {pending ? "Saving…" : "Update status"}
      </Button>
    </form>
  );
}

export function NoteForm({ inquiryId }: { inquiryId: string }) {
  const { toast } = useToast();
  const formRef = useRef<HTMLFormElement>(null);
  const [state, formAction, pending] = useActionState<AdminFormState, FormData>(
    addInquiryNoteAction,
    {},
  );

  useEffect(() => {
    if (state?.success) {
      formRef.current?.reset();
      toast({ title: "Note added", variant: "success" });
    }
  }, [state, toast]);

  return (
    <form ref={formRef} action={formAction} className="flex flex-col gap-4">
      <ActionError error={state?.error} />
      <input type="hidden" name="id" value={inquiryId} />
      <div className="flex flex-col gap-2">
        <Label htmlFor="note-body">Add an internal note</Label>
        <Textarea
          id="note-body"
          name="body"
          rows={3}
          required
          placeholder="Only you can see notes — quotes discussed, drafts sent, follow-ups…"
        />
      </div>
      <Button type="submit" variant="secondary" disabled={pending} className="self-start">
        {pending ? "Adding…" : "Add note"}
      </Button>
    </form>
  );
}

export function ConfirmDeleteButton({
  label,
  confirmMessage,
}: {
  label: string;
  confirmMessage: string;
}) {
  return (
    <Button
      type="submit"
      variant="danger"
      size="sm"
      onClick={(event) => {
        if (!window.confirm(confirmMessage)) event.preventDefault();
      }}
    >
      {label}
    </Button>
  );
}

export function ProjectForm({ project }: { project?: ProjectRow }) {
  const { toast } = useToast();
  const [state, formAction, pending] = useActionState<AdminFormState, FormData>(
    saveProjectAction,
    {},
  );

  useEffect(() => {
    if (state?.success) toast({ title: "Project saved", variant: "success" });
  }, [state, toast]);

  return (
    <form action={formAction} className="flex flex-col gap-5" noValidate>
      <ActionError error={state?.error} />
      {project ? <input type="hidden" name="id" value={project.id} /> : null}

      <div className="grid gap-5 sm:grid-cols-2">
        <div className="flex flex-col gap-2">
          <Label htmlFor="project-title">Title *</Label>
          <Input
            id="project-title"
            name="title"
            required
            defaultValue={project?.title ?? ""}
            placeholder="Project name"
          />
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="project-slug">Slug *</Label>
          <Input
            id="project-slug"
            name="slug"
            required
            defaultValue={project?.slug ?? ""}
            placeholder="my-project"
          />
          <p className="text-xs text-muted">Lowercase letters, numbers and hyphens.</p>
        </div>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div className="flex flex-col gap-2">
          <Label htmlFor="project-category">Category</Label>
          <Input
            id="project-category"
            name="category"
            defaultValue={project?.category ?? ""}
            placeholder="e.g. BROWSER GAME"
          />
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="project-sort">Sort order</Label>
          <Input
            id="project-sort"
            name="sortOrder"
            type="number"
            min={0}
            defaultValue={project?.sort_order ?? 0}
          />
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="project-description">Description</Label>
        <Textarea
          id="project-description"
          name="description"
          rows={4}
          defaultValue={project?.description ?? ""}
          placeholder="What is this project?"
        />
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div className="flex flex-col gap-2">
          <Label htmlFor="project-image">Image URL / path</Label>
          <Input
            id="project-image"
            name="imageUrl"
            defaultValue={project?.image_url ?? ""}
            placeholder="/previews/my-project.webp"
          />
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="project-image-alt">Image alt text</Label>
          <Input
            id="project-image-alt"
            name="imageAlt"
            defaultValue={project?.image_alt ?? ""}
            placeholder="Describe the preview"
          />
        </div>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div className="flex flex-col gap-2">
          <Label htmlFor="project-link">Live demo URL</Label>
          <Input
            id="project-link"
            name="linkUrl"
            defaultValue={project?.link_url ?? ""}
            placeholder="https://…"
          />
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="project-repo">Repository URL</Label>
          <Input
            id="project-repo"
            name="repoUrl"
            defaultValue={project?.repo_url ?? ""}
            placeholder="https://github.com/…"
          />
        </div>
      </div>

      <label className="flex items-center gap-3 text-sm font-medium">
        <input
          type="checkbox"
          name="published"
          defaultChecked={project?.published ?? true}
          className="size-4 accent-gold"
        />
        Published (visible on the public site)
      </label>

      <Button type="submit" size="lg" disabled={pending} className="self-start">
        {pending ? "Saving…" : project ? "Save changes" : "Create project"}
      </Button>
    </form>
  );
}

export function ServiceForm({ service }: { service?: Service }) {
  const { toast } = useToast();
  const [state, formAction, pending] = useActionState<AdminFormState, FormData>(
    saveServiceAction,
    {},
  );

  useEffect(() => {
    if (state?.success) toast({ title: "Service saved", variant: "success" });
  }, [state, toast]);

  return (
    <form action={formAction} className="flex flex-col gap-5" noValidate>
      <ActionError error={state?.error} />
      {service ? <input type="hidden" name="id" value={service.id} /> : null}

      <div className="grid gap-5 sm:grid-cols-2">
        <div className="flex flex-col gap-2">
          <Label htmlFor="service-name">Name *</Label>
          <Input
            id="service-name"
            name="name"
            required
            defaultValue={service?.name ?? ""}
            placeholder="e.g. Web development"
          />
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="service-sort">Sort order</Label>
          <Input
            id="service-sort"
            name="sortOrder"
            type="number"
            min={0}
            defaultValue={service?.sort_order ?? 0}
          />
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="service-description">Description</Label>
        <Textarea
          id="service-description"
          name="description"
          rows={3}
          defaultValue={service?.description ?? ""}
          placeholder="What does this service include?"
        />
      </div>

      <label className="flex items-center gap-3 text-sm font-medium">
        <input
          type="checkbox"
          name="active"
          defaultChecked={service?.active ?? true}
          className="size-4 accent-gold"
        />
        Active (shown on the public site and inquiry form)
      </label>

      <Button type="submit" size="lg" disabled={pending} className="self-start">
        {pending ? "Saving…" : service ? "Save changes" : "Create service"}
      </Button>
    </form>
  );
}
