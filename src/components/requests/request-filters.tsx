"use client";

import { ChevronDown, Search } from "lucide-react";
import { useEffect, useState } from "react";
import { field, fieldLabel } from "@/components/styles";
import { REQUEST_STATUSES } from "@/lib/api-types";
import {
  updateListParams,
  type RequestListParams,
} from "@/lib/request-list-params";
import { STATUS_LABELS } from "./request-status";

const SEARCH_DELAY_MS = 300;

export function RequestFilters({
  search,
  status,
}: Pick<RequestListParams, "search" | "status">) {
  return (
    <div className="flex flex-wrap items-end gap-3">
      <SearchInput value={search} />
      <label className={fieldLabel}>
        Status
        <span className="relative">
          <select
            value={status ?? ""}
            onChange={(event) =>
              updateListParams({
                status:
                  REQUEST_STATUSES.find(
                    (item) => item === event.target.value,
                  ) ?? null,
              })
            }
            className={`${field} appearance-none pr-10`}
          >
            <option value="">All statuses</option>
            {REQUEST_STATUSES.map((item) => (
              <option key={item} value={item}>
                {STATUS_LABELS[item]}
              </option>
            ))}
          </select>
          <ChevronDown
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-slate-600"
          />
        </span>
      </label>
    </div>
  );
}

function SearchInput({ value }: { value: string }) {
  const [draft, setDraft] = useState(value);
  const [lastValue, setLastValue] = useState(value);

  if (value !== lastValue) {
    setLastValue(value);
    if (value !== draft.trim()) setDraft(value);
  }

  useEffect(() => {
    const search = draft.trim();
    if (search === value) return;
    const timer = setTimeout(
      () => updateListParams({ search }, { replace: true }),
      SEARCH_DELAY_MS,
    );
    return () => clearTimeout(timer);
  }, [draft, value]);

  return (
    <label className={`${fieldLabel} min-w-60 flex-1`}>
      Search
      <span className="relative">
        <Search
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-slate-600"
        />
        <input
          type="search"
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          placeholder="Request ID, customer, or provider"
          className={`${field} pl-10`}
        />
      </span>
    </label>
  );
}
