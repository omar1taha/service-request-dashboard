import { card, focusRing } from "@/components/styles";
import { REQUEST_STATUSES, type RequestStatus } from "@/lib/api-types";
import { STATUS_COLORS, STATUS_LABELS } from "./request-status";

export function SummaryCounts({
  counts,
  selected,
  onSelect,
}: {
  counts: Record<RequestStatus, number> | undefined;
  selected: RequestStatus | null;
  onSelect: (status: RequestStatus | null) => void;
}) {
  const total = counts
    ? REQUEST_STATUSES.reduce((sum, status) => sum + counts[status], 0)
    : 0;

  return (
    <ul className="grid grid-cols-2 gap-4 lg:grid-cols-4">
      {REQUEST_STATUSES.map((status) => (
        <li key={status}>
          <button
            type="button"
            aria-pressed={status === selected}
            onClick={() => onSelect(status === selected ? null : status)}
            className={`${card} ${focusRing} w-full px-5 py-4 text-left transition-colors hover:border-teal-700 aria-pressed:border-teal-800 aria-pressed:ring-1 aria-pressed:ring-teal-800`}
          >
            <span className="block text-sm font-medium text-slate-600">
              {STATUS_LABELS[status]}
            </span>
            <span className="mt-1 block text-4xl font-bold tracking-tight tabular-nums">
              {counts?.[status] ?? "–"}
            </span>
            <span
              aria-hidden="true"
              className="mt-3 block h-1.5 overflow-hidden rounded-full bg-slate-200"
            >
              <span
                className={`block h-full rounded-full ${STATUS_COLORS[status]}`}
                style={{
                  width: `${counts && total ? (counts[status] / total) * 100 : 0}%`,
                }}
              />
            </span>
          </button>
        </li>
      ))}
    </ul>
  );
}
