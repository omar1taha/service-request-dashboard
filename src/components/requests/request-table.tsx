"use client";

import {
  createColumnHelper,
  functionalUpdate,
  rowPaginationFeature,
  rowSortingFeature,
  tableFeatures,
  useTable,
  type SortingState,
} from "@tanstack/react-table";
import { ArrowDown, ArrowUp, ChevronsUpDown } from "lucide-react";
import Link from "next/link";
import { card, secondaryButton, textLink } from "@/components/styles";
import {
  REQUEST_SORT_FIELDS,
  type RequestListResponse,
  type ServiceRequest,
  type SortOrder,
} from "@/lib/api-types";
import {
  updateListParams,
  type RequestListParams,
} from "@/lib/request-list-params";
import { DateTime } from "./date-time";
import { StatusBadge } from "./request-status";

const features = tableFeatures({ rowSortingFeature, rowPaginationFeature });
const helper = createColumnHelper<typeof features, ServiceRequest>();

const columns = helper.columns([
  helper.accessor("id", {
    header: "Request",
    cell: ({ getValue }) => (
      <Link href={`/requests/${getValue()}`} className={textLink}>
        {getValue()}
      </Link>
    ),
  }),
  helper.accessor("customer", { header: "Customer" }),
  helper.accessor((request) => request.provider?.name, {
    id: "provider",
    header: "Provider",
    cell: ({ getValue }) =>
      getValue() ?? <span className="text-slate-600">Unassigned</span>,
  }),
  helper.accessor("status", {
    header: "Status",
    cell: ({ getValue }) => <StatusBadge status={getValue()} />,
  }),
  helper.accessor("createdAt", {
    header: "Created",
    cell: ({ getValue }) => <DateTime value={getValue()} />,
  }),
  helper.accessor("updatedAt", {
    header: "Last updated",
    cell: ({ getValue }) => <DateTime value={getValue()} />,
  }),
]);

const SORT_ICONS = { asc: ArrowUp, desc: ArrowDown };
const ARIA_SORT = { asc: "ascending", desc: "descending" } as const;

function SortIcon({ direction }: { direction: SortOrder | false }) {
  const Icon = direction ? SORT_ICONS[direction] : ChevronsUpDown;
  return (
    <Icon
      aria-hidden="true"
      className={`size-3.5 ${direction ? "text-teal-800" : "text-slate-400"}`}
    />
  );
}

export function RequestTable({
  result,
  params,
  isUpdating,
}: {
  result: RequestListResponse;
  params: RequestListParams;
  isUpdating: boolean;
}) {
  const sorting: SortingState = [
    { id: params.sort, desc: params.order === "desc" },
  ];
  const pagination = { pageIndex: params.page - 1, pageSize: result.pageSize };

  const table = useTable({
    features,
    columns,
    data: result.items,
    getRowId: (request) => request.id,
    manualSorting: true,
    manualPagination: true,
    rowCount: result.totalItems,
    enableSortingRemoval: false,
    enableMultiSort: false,
    state: { sorting, pagination },
    onSortingChange: (updater) => {
      const [next] = functionalUpdate(updater, sorting);
      const sort = REQUEST_SORT_FIELDS.find((field) => field === next?.id);
      if (sort) updateListParams({ sort, order: next.desc ? "desc" : "asc" });
    },
    onPaginationChange: (updater) =>
      updateListParams({
        page: functionalUpdate(updater, pagination).pageIndex + 1,
      }),
  });

  const firstRow = (result.page - 1) * result.pageSize + 1;

  return (
    <div
      aria-busy={isUpdating}
      className={isUpdating ? "opacity-60 transition-opacity" : undefined}
    >
      <div
        role="region"
        aria-label="Service requests"
        tabIndex={0}
        className={`${card} overflow-x-auto focus-visible:outline-2 focus-visible:outline-teal-700`}
      >
        <table className="w-full text-left text-sm whitespace-nowrap">
          <thead className="border-b border-slate-200 bg-slate-50">
            {table.getHeaderGroups().map((group) => (
              <tr key={group.id}>
                {group.headers.map((header) => {
                  const direction = header.column.getIsSorted();
                  return (
                    <th
                      key={header.id}
                      scope="col"
                      aria-sort={direction ? ARIA_SORT[direction] : undefined}
                    >
                      <button
                        type="button"
                        onClick={header.column.getToggleSortingHandler()}
                        className="flex w-full items-center gap-1.5 px-5 py-3 font-semibold text-slate-700 hover:bg-slate-100 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-teal-700"
                      >
                        <table.FlexRender header={header} />
                        <SortIcon direction={direction} />
                      </button>
                    </th>
                  );
                })}
              </tr>
            ))}
          </thead>
          <tbody className="divide-y divide-slate-200">
            {table.getRowModel().rows.map((row) => (
              <tr key={row.id} className="hover:bg-teal-50/60">
                {row.getAllCells().map((cell) => (
                  <td key={cell.id} className="px-5 py-3.5">
                    <table.FlexRender cell={cell} />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <nav
        aria-label="Request pages"
        className="mt-3 flex flex-wrap items-center justify-between gap-3"
      >
        <p role="status" className="text-sm text-slate-600">
          Showing {firstRow}–{firstRow + result.items.length - 1} of{" "}
          {result.totalItems}
        </p>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => table.previousPage()}
            disabled={!table.getCanPreviousPage()}
            className={secondaryButton}
          >
            Previous
          </button>
          <span className="text-sm">
            Page {result.page} of {result.totalPages}
          </span>
          <button
            type="button"
            onClick={() => table.nextPage()}
            disabled={!table.getCanNextPage()}
            className={secondaryButton}
          >
            Next
          </button>
        </div>
      </nav>
    </div>
  );
}
