import {
  REQUEST_SORT_FIELDS,
  REQUEST_STATUSES,
  type RequestListResponse,
  type RequestSortField,
  type ServiceRequest,
} from "@/lib/api-types";
import {
  DEFAULT_ORDER,
  DEFAULT_SORT,
  type RequestListParams,
} from "@/lib/request-list-params";
import { updateRequest } from "./changes";
import { ApiError } from "./errors";
import { getStore } from "./store";

const DEFAULT_PAGE_SIZE = 10;
const MAX_PAGE_SIZE = 50;

interface RequestListQuery extends RequestListParams {
  pageSize: number;
}

function parseChoice<T extends string>(
  params: URLSearchParams,
  name: string,
  choices: readonly T[],
): T | null {
  const value = params.get(name);
  if (!value) return null;
  const match = choices.find((choice) => choice === value);
  if (!match) {
    throw new ApiError(
      "bad_request",
      `"${name}" must be one of: ${choices.join(", ")}.`,
    );
  }
  return match;
}

function parsePositiveInteger(
  params: URLSearchParams,
  name: string,
  fallback: number,
  max = Number.MAX_SAFE_INTEGER,
): number {
  const value = params.get(name);
  if (!value) return fallback;
  const number = Number(value);
  if (!/^\d+$/.test(value) || number < 1 || number > max) {
    throw new ApiError(
      "bad_request",
      `"${name}" must be a whole number from 1 to ${max}.`,
    );
  }
  return number;
}

export function parseListQuery(params: URLSearchParams): RequestListQuery {
  return {
    search: params.get("search")?.trim().toLowerCase() ?? "",
    status: parseChoice(params, "status", REQUEST_STATUSES),
    sort: parseChoice(params, "sort", REQUEST_SORT_FIELDS) ?? DEFAULT_SORT,
    order: parseChoice(params, "order", ["asc", "desc"]) ?? DEFAULT_ORDER,
    page: parsePositiveInteger(params, "page", 1),
    pageSize: parsePositiveInteger(
      params,
      "pageSize",
      DEFAULT_PAGE_SIZE,
      MAX_PAGE_SIZE,
    ),
  };
}

function sortValue(request: ServiceRequest, field: RequestSortField): string {
  return field === "provider" ? (request.provider?.name ?? "") : request[field];
}

export function listRequests(query: RequestListQuery): RequestListResponse {
  const all = [...getStore().requests.values()];

  const counts = { pending: 0, accepted: 0, completed: 0, cancelled: 0 };
  for (const request of all) counts[request.status] += 1;

  const direction = query.order === "asc" ? 1 : -1;
  const matches = all
    .filter(
      (request) =>
        (!query.status || request.status === query.status) &&
        [request.id, request.customer, request.provider?.name ?? ""].some(
          (text) => text.toLowerCase().includes(query.search),
        ),
    )
    .sort(
      (a, b) =>
        direction *
          sortValue(a, query.sort).localeCompare(sortValue(b, query.sort)) ||
        a.id.localeCompare(b.id),
    );

  const start = (query.page - 1) * query.pageSize;
  return {
    items: matches.slice(start, start + query.pageSize),
    page: query.page,
    pageSize: query.pageSize,
    totalItems: matches.length,
    totalPages: Math.ceil(matches.length / query.pageSize),
    counts,
  };
}

export function getRequest(id: string): ServiceRequest {
  const request = getStore().requests.get(id);
  if (!request) throw new ApiError("not_found", `Request ${id} was not found.`);
  return request;
}

export function cancelRequest(id: string): ServiceRequest {
  const request = getRequest(id);
  if (request.status !== "pending") {
    throw new ApiError(
      "conflict",
      `Only pending requests can be cancelled. ${id} is ${request.status}.`,
    );
  }
  return updateRequest(request, { status: "cancelled" }, Date.now());
}
