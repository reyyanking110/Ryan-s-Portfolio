import { Badge } from "@/components/ui/badge";
import type { InquiryStatus } from "@/lib/data/inquiries";
import { INQUIRY_STATUS_LABELS } from "@/lib/validations";

const STATUS_VARIANTS: Record<InquiryStatus, "gold" | "default" | "outline" | "success" | "error"> =
  {
    new: "gold",
    in_discussion: "default",
    quoted: "outline",
    in_progress: "default",
    completed: "success",
    cancelled: "error",
  };

export function StatusBadge({ status }: { status: InquiryStatus }) {
  return (
    <Badge variant={STATUS_VARIANTS[status]}>
      <span aria-hidden="true" className="size-1.5 rounded-full bg-current" />
      {INQUIRY_STATUS_LABELS[status]}
    </Badge>
  );
}
