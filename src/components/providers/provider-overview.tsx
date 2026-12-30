"use client";

import { useQuery } from "@tanstack/react-query";
import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { useLiveStatus } from "@/components/live/live-updates";
import { LoadError } from "@/components/message";
import { card, warningNotice } from "@/components/styles";
import type { Provider } from "@/lib/api-types";
import { formatCoordinates } from "@/lib/coordinates";
import { providersQuery } from "@/lib/providers-query";
import {
  formatUpdateTime,
  initials,
  isLocationStale,
  MARKER_BASE,
  MARKER_CLASSES,
  PROVIDER_STATUS_LABELS,
} from "./provider-status";

const ProviderMap = dynamic(() => import("./provider-map"), {
  ssr: false,
  loading: () => (
    <p
      role="status"
      className="flex h-80 items-center justify-center bg-slate-200 lg:h-[27rem]"
    >
      Loading map…
    </p>
  ),
});

function useNow(intervalMs: number): number {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), intervalMs);
    return () => clearInterval(timer);
  }, [intervalMs]);
  return now;
}

export function ProviderOverview() {
  const liveStatus = useLiveStatus();
  const now = useNow(5_000);
  const { data, isPending, isError, isFetching, refetch } =
    useQuery(providersQuery);

  return (
    <section
      aria-labelledby="providers-heading"
      className="flex flex-col gap-4"
    >
      <h2 id="providers-heading" className="text-lg font-bold">
        Providers
      </h2>
      {isPending && <p role="status">Loading providers…</p>}
      {isError && (
        <LoadError
          subject="providers"
          hasData={Boolean(data)}
          isFetching={isFetching}
          onRetry={() => refetch()}
        />
      )}
      {(liveStatus === "reconnecting" || liveStatus === "disconnected") && (
        <p role="status" className={warningNotice}>
          Live updates are paused. Provider locations may be out of date.
        </p>
      )}
      {data && (
        <div
          className={`${card} grid overflow-hidden lg:grid-cols-[1fr_22rem]`}
        >
          <ProviderMap providers={data} now={now} />
          <ul className="divide-y divide-slate-200 border-slate-200 max-lg:border-t lg:border-l">
            {data.map((provider) => (
              <ProviderRow
                key={provider.id}
                provider={provider}
                isStale={isLocationStale(provider, now)}
              />
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}

function ProviderRow({
  provider,
  isStale,
}: {
  provider: Provider;
  isStale: boolean;
}) {
  const { name, status, location, locationUpdatedAt } = provider;
  return (
    <li className="flex h-18 items-center gap-3 px-4 text-sm">
      <span
        aria-hidden="true"
        className={`${MARKER_BASE} ${MARKER_CLASSES[status]}`}
      >
        {initials(name)}
      </span>
      <div className="min-w-0 flex-1">
        <p className="truncate font-semibold">{name}</p>
        <p className="text-slate-600 tabular-nums">
          {formatCoordinates(location)}
        </p>
      </div>
      <div className="text-right">
        <p className="font-medium">{PROVIDER_STATUS_LABELS[status]}</p>
        <p
          className={`tabular-nums ${isStale ? "font-medium text-amber-800" : "text-slate-600"}`}
        >
          {isStale && "Stale, "}
          <time dateTime={locationUpdatedAt}>
            {formatUpdateTime(locationUpdatedAt)}
          </time>
        </p>
      </div>
    </li>
  );
}
