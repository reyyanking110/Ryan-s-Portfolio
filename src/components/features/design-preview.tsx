"use client";

import { useState, type FormEvent } from "react";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Modal } from "@/components/ui/modal";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/components/ui/toast";

/**
 * Step 1 design-system showcase: exercises toast, modal, form fields,
 * avatar and badges so the foundation can be reviewed in the preview.
 * Replaced by real feature components in later steps.
 */
export function DesignPreview() {
  const [modalOpen, setModalOpen] = useState(false);
  const { toast } = useToast();

  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    toast({
      title: "Form submitted (preview)",
      description:
        "This demo form does not send anything yet — auth and inquiries arrive in Steps 2–4.",
      variant: "success",
    });
  };

  return (
    <>
      <div className="flex flex-wrap items-center gap-3">
        <Button
          variant="secondary"
          onClick={() =>
            toast({
              title: "Welcome to Reyyan Graphix",
              description: "Toast notifications are working.",
              variant: "success",
            })
          }
        >
          Show toast
        </Button>
        <Button variant="outline" onClick={() => setModalOpen(true)}>
          Open modal
        </Button>
        <Badge variant="gold">Step 1 · Design system</Badge>
      </div>

      <form onSubmit={onSubmit} className="mt-10 grid max-w-xl gap-4">
        <div className="flex items-center gap-3">
          <Avatar name="Syed Reyyan Abbas Rizvi" />
          <div>
            <p className="text-sm font-semibold">Syed Reyyan Abbas Rizvi</p>
            <p className="flex items-center gap-2 text-xs text-muted">
              Founder, Reyyan Graphix Designz <Badge variant="success">Available</Badge>
            </p>
          </div>
        </div>
        <div className="grid gap-2">
          <Label htmlFor="demo-name">Your name</Label>
          <Input id="demo-name" placeholder="e.g. Ali Khan" autoComplete="name" />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="demo-message">Project details</Label>
          <Textarea id="demo-message" placeholder="Tell us about your project…" rows={4} />
        </div>
        <div>
          <Button type="submit">Submit preview form</Button>
        </div>
      </form>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Preview modal"
        description="Keyboard accessible: Escape closes, focus is managed, backdrop click closes."
      >
        <p className="text-sm leading-relaxed text-muted">
          This is the reusable dialog primitive from the Step 1 design system. Feature modals
          (confirmations, mobile-only flows) will build on it in later steps.
        </p>
        <div className="mt-6 flex justify-end gap-3">
          <Button variant="secondary" onClick={() => setModalOpen(false)}>
            Cancel
          </Button>
          <Button
            onClick={() => {
              setModalOpen(false);
              toast({ title: "Confirmed (preview)", variant: "success" });
            }}
          >
            Confirm
          </Button>
        </div>
      </Modal>
    </>
  );
}
