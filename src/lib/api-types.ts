export const REQUEST_STATUSES = [
  "pending",
  "accepted",
  "completed",
  "cancelled",
] as const;
export type RequestStatus = (typeof REQUEST_STATUSES)[number];

export const REQUEST_SORT_FIELDS = [
  "id",
  "customer",
  "provider",
  "status",
  "createdAt",
  "updatedAt",
] as const;
export type RequestSortField = (typeof REQUEST_SORT_FIELDS)[number];

export type SortOrder = "asc" | "desc";
export type Role = "admin" | "viewer";
export type ProviderStatus = "available" | "busy" | "offline";

export interface Coordinates {
  lat: number;
  lng: number;
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
}

export interface ServiceRequest {
  id: string;
  customer: string;
  provider: { id: string; name: string } | null;
  status: RequestStatus;
  pickup: Coordinates;
  destination: Coordinates;
  createdAt: string;
  updatedAt: string;
  version: number;
}

export interface Provider {
  id: string;
  name: string;
  status: ProviderStatus;
  location: Coordinates;
  locationUpdatedAt: string;
  version: number;
}

interface LiveEventBase {
  eventId: string;
  entityId: string;
  version: number;
}

export interface RequestEvent extends LiveEventBase {
  type: "request.updated";
  changes: Pick<ServiceRequest, "status" | "provider" | "updatedAt">;
}

export interface ProviderEvent extends LiveEventBase {
  type: "provider.updated";
  changes: Pick<Provider, "status" | "location" | "locationUpdatedAt">;
}

export type LiveEvent = RequestEvent | ProviderEvent;

export interface RequestListResponse {
  items: ServiceRequest[];
  page: number;
  pageSize: number;
  totalItems: number;
  totalPages: number;
  counts: Record<RequestStatus, number>;
}

export type ApiErrorCode =
  | "bad_request"
  | "invalid_credentials"
  | "unauthenticated"
  | "forbidden"
  | "not_found"
  | "conflict";

export interface ApiErrorBody {
  error: { code: ApiErrorCode; message: string };
}
