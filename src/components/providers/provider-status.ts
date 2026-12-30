import type { Provider, ProviderStatus } from "@/lib/api-types";

export const PROVIDER_STATUS_LABELS: Record<ProviderStatus, string> = {
  available: "Available",
  busy: "Busy",
  offline: "Offline",
};

const STALE_AFTER_MS = 60_000;

export function isLocationStale(provider: Provider, now: number): boolean {
  return now - Date.parse(provider.locationUpdatedAt) > STALE_AFTER_MS;
}

export const MARKER_BASE =
  "flex size-9 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white";

export const MARKER_CLASSES: Record<ProviderStatus, string> = {
  available: "bg-green-700",
  busy: "bg-sky-700",
  offline: "bg-slate-600",
};

const timeFormat = new Intl.DateTimeFormat("en-GB", { timeStyle: "medium" });

export function formatUpdateTime(value: string): string {
  return timeFormat.format(new Date(value));
}

export function initials(name: string): string {
  return name
    .split(" ")
    .map((word) => word[0])
    .join("");
}
