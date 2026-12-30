"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { useSearchParams } from "next/navigation";
import { useRef } from "react";
import { ProviderOverview } from "@/components/providers/provider-overview";
import { LoadError, Message } from "@/components/message";
import { card } from "@/components/styles";
import { apiFetch } from "@/lib/api-client";
import type { RequestListResponse } from "@/lib/api-types";
import {
  readListParams,
  toQueryString,
  updateListParams,
} from "@/lib/request-list-params";
import { RequestFilters } from "./request-filters";
import { RequestTable } from "./request-table";
import { SummaryCounts } from "./summary-counts";

export function RequestDashboard() {
  const params = readListParams(useSearchParams());
  const headingRef = useRef<HTMLHeadingElement>(null);

  const { data, isPending, isError, isPlaceholderData, isFetching, refetch } =
    useQuery({
      queryKey: ["requests", "list", params],
      queryFn: ({ signal }) =>
        apiFetch<RequestListResponse>(`/requests?${toQueryString(params)}`, {
          signal,
        }),
      placeholderData: keepPreviousData,
    });

  return (
    <div className="flex flex-col gap-8">
      <SummaryCounts
        counts={data?.counts}
        selected={params.status}
        onSelect={(status) => {
          updateListParams({ status });
          headingRef.current?.scrollIntoView();
        }}
      />
      <ProviderOverview />
      <section
        aria-labelledby="requests-heading"
        className="flex flex-col gap-4"
      >
        <h2
          ref={headingRef}
          id="requests-heading"
          className="scroll-mt-6 text-lg font-bold"
        >
          Requests
        </h2>
        <RequestFilters search={params.search} status={params.status} />

        {isError && (
          <LoadError
            subject="requests"
            hasData={Boolean(data)}
            isFetching={isFetching}
            onRetry={() => refetch()}
          />
        )}
        {isPending && <TableSkeleton />}
        {data && data.items.length > 0 && (
          <RequestTable
            result={data}
            params={params}
            isUpdating={isPlaceholderData}
          />
        )}
        {data && data.totalItems === 0 && (
          <Message
            role="status"
            text="No requests match your filters."
            action="Clear filters"
            onAction={() => updateListParams({ search: "", status: null })}
          />
        )}
        {data && data.totalItems > 0 && data.items.length === 0 && (
          <Message
            role="status"
            text="This page has no requests."
            action="Go to the first page"
            onAction={() => updateListParams({ page: 1 })}
          />
        )}
      </section>
    </div>
  );
}

function TableSkeleton() {
  return (
    <div role="status" className={`${card} flex flex-col gap-4 p-5`}>
      <span className="sr-only">Loading requests…</span>
      {Array.from({ length: 10 }, (_, index) => (
        <div
          key={index}
          className="h-6 rounded bg-slate-200 motion-safe:animate-pulse"
        />
      ))}
    </div>
  );
}
