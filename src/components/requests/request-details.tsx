"use client";

import { useQuery } from "@tanstack/react-query";
import type { ReactNode } from "react";
import { LoadError } from "@/components/message";
import { card } from "@/components/styles";
import { ApiRequestError, apiFetch } from "@/lib/api-client";
import type { Coordinates, ServiceRequest } from "@/lib/api-types";
import { formatCoordinates } from "@/lib/coordinates";
import { CancelRequest } from "./cancel-request";
import { DateTime } from "./date-time";
import { StatusBadge } from "./request-status";

export function RequestDetails({
  id,
  canCancel,
}: {
  id: string;
  canCancel: boolean;
}) {
  const { data, error, isPending, isFetching, refetch } = useQuery({
    queryKey: ["requests", "detail", id],
    queryFn: ({ signal }) =>
      apiFetch<ServiceRequest>(`/requests/${encodeURIComponent(id)}`, {
        signal,
      }),
  });

  const notFound =
    error instanceof ApiRequestError && error.code === "not_found";

  return (
    <>
      <div className="flex flex-wrap items-center gap-3">
        <h1 className="text-3xl font-bold tracking-tight">
          {notFound ? "Request not found" : `Request ${data?.id ?? ""}`}
        </h1>
        {data && <StatusBadge status={data.status} />}
      </div>

      {notFound && <p>Check the request ID, or go back to all requests.</p>}
      {error && !notFound && (
        <LoadError
          subject="this request"
          hasData={Boolean(data)}
          isFetching={isFetching}
          onRetry={() => refetch()}
        />
      )}
      {isPending && <p role="status">Loading request…</p>}

      {data && (
        <>
          <div className={`${card} grid sm:grid-cols-2`}>
            <dl className="flex flex-col gap-8 border-slate-200 p-6 max-sm:border-b sm:border-r">
              <Stop label="Pickup" point={data.pickup} dot="bg-teal-800" />
              <Stop
                label="Destination"
                point={data.destination}
                dot="bg-amber-500"
              />
            </dl>
            <dl className="grid content-start gap-5 p-6">
              <Field label="Customer">{data.customer}</Field>
              <Field label="Assigned provider">
                {data.provider?.name ?? "Unassigned"}
              </Field>
              <Field label="Created">
                <DateTime value={data.createdAt} />
              </Field>
              <Field label="Last updated">
                <DateTime value={data.updatedAt} />
              </Field>
            </dl>
          </div>
          {canCancel ? (
            <CancelRequest request={data} />
          ) : (
            <p className="text-sm text-slate-600">
              You have read-only access. Only an Operations Admin can cancel
              requests.
            </p>
          )}
        </>
      )}
    </>
  );
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div>
      <dt className="text-sm text-slate-600">{label}</dt>
      <dd className="mt-0.5 font-semibold tabular-nums">{children}</dd>
    </div>
  );
}

function Stop({
  label,
  point,
  dot,
}: {
  label: string;
  point: Coordinates;
  dot: string;
}) {
  return (
    <div className="group relative pl-9">
      <dt className="text-sm text-slate-600">
        <span
          aria-hidden="true"
          className="absolute top-3 -bottom-9 left-2 w-0.5 bg-slate-300 group-last:hidden"
        />
        <span
          aria-hidden="true"
          className={`absolute top-1 left-0 size-4.5 rounded-full border-4 border-white ring-1 ring-slate-300 ${dot}`}
        />
        {label} coordinates
      </dt>
      <dd className="mt-0.5 text-lg font-semibold tabular-nums">
        {formatCoordinates(point)}
      </dd>
    </div>
  );
}
