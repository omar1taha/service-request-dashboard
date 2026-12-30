"use client";

import { useLiveStatus, type LiveStatus } from "./live-updates";

const LABELS: Record<LiveStatus, string> = {
  connecting: "Connecting…",
  live: "Live",
  reconnecting: "Reconnecting…",
  disconnected: "Disconnected",
};

const DOT_CLASSES: Record<LiveStatus, string> = {
  connecting: "bg-slate-300",
  live: "bg-green-400",
  reconnecting: "bg-amber-400",
  disconnected: "bg-red-400",
};

export function ConnectionStatus() {
  const status = useLiveStatus();
  return (
    <p
      role="status"
      className="flex items-center gap-2 rounded-full bg-teal-900 px-3 py-1.5 text-sm font-medium"
    >
      <span
        aria-hidden="true"
        className={`size-2.5 rounded-full ${DOT_CLASSES[status]}`}
      />
      <span className="sr-only">Live updates: </span>
      {LABELS[status]}
    </p>
  );
}
