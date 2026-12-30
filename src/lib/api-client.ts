import type { ApiErrorBody, ApiErrorCode } from "./api-types";

export class ApiRequestError extends Error {
  constructor(
    readonly status: number,
    readonly code: ApiErrorCode | "unknown",
    message: string,
  ) {
    super(message);
  }
}

export async function apiFetch<T>(
  path: string,
  init?: RequestInit,
): Promise<T> {
  const response = await fetch(`/api${path}`, init);
  if (!response.ok) {
    const body = (await response
      .json()
      .catch(() => null)) as ApiErrorBody | null;
    throw new ApiRequestError(
      response.status,
      body?.error?.code ?? "unknown",
      body?.error?.message ?? "Something went wrong. Please try again.",
    );
  }
  return (response.status === 204 ? undefined : await response.json()) as T;
}

export function errorText(error: Error): string {
  return error instanceof ApiRequestError
    ? error.message
    : "Could not reach the server. Check your connection and try again.";
}

export function isSessionError(error: unknown): boolean {
  return error instanceof ApiRequestError && error.code === "unauthenticated";
}
