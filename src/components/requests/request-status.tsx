import type { RequestStatus } from "@/lib/api-types";

export const STATUS_LABELS: Record<RequestStatus, string> = {
  pending: "Pending",
  accepted: "Accepted",
  completed: "Completed",
  cancelled: "Cancelled",
};

const STATUS_CLASSES: Record<RequestStatus, string> = {
  pending: "bg-amber-100 text-amber-900",
  accepted: "bg-sky-100 text-sky-900",
  completed: "bg-green-100 text-green-900",
  cancelled: "bg-slate-200 text-slate-800",
};

export const STATUS_COLORS: Record<RequestStatus, string> = {
  pending: "bg-amber-500",
  accepted: "bg-sky-600",
  completed: "bg-green-600",
  cancelled: "bg-slate-500",
};

export function StatusBadge({ status }: { status: RequestStatus }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-sm font-semibold ${STATUS_CLASSES[status]}`}
    >
      <span
        aria-hidden="true"
        className={`size-1.5 rounded-full ${STATUS_COLORS[status]}`}
      />
      {STATUS_LABELS[status]}
    </span>
  );
}
