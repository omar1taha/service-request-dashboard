import {
  REQUEST_SORT_FIELDS,
  REQUEST_STATUSES,
  type RequestSortField,
  type RequestStatus,
  type SortOrder,
} from "./api-types";

export interface RequestListParams {
  search: string;
  status: RequestStatus | null;
  sort: RequestSortField;
  order: SortOrder;
  page: number;
}

export const DEFAULT_SORT: RequestSortField = "createdAt";
export const DEFAULT_ORDER: SortOrder = "desc";

export function readListParams(params: URLSearchParams): RequestListParams {
  const page = Number(params.get("page"));
  return {
    search: params.get("search")?.trim() ?? "",
    status:
      REQUEST_STATUSES.find((status) => status === params.get("status")) ??
      null,
    sort:
      REQUEST_SORT_FIELDS.find((field) => field === params.get("sort")) ??
      DEFAULT_SORT,
    order: params.get("order") === "asc" ? "asc" : DEFAULT_ORDER,
    page: Number.isSafeInteger(page) && page > 0 ? page : 1,
  };
}

export function toQueryString(params: RequestListParams): string {
  const query = new URLSearchParams();
  if (params.search) query.set("search", params.search);
  if (params.status) query.set("status", params.status);
  if (params.sort !== DEFAULT_SORT || params.order !== DEFAULT_ORDER) {
    query.set("sort", params.sort);
    query.set("order", params.order);
  }
  if (params.page > 1) query.set("page", String(params.page));
  return query.toString();
}

export function updateListParams(
  changes: Partial<RequestListParams>,
  { replace = false } = {},
): void {
  const current = readListParams(new URLSearchParams(window.location.search));
  const query = toQueryString({ ...current, page: 1, ...changes });
  const url = query ? `?${query}` : window.location.pathname;
  if (replace) window.history.replaceState(null, "", url);
  else window.history.pushState(null, "", url);
}
