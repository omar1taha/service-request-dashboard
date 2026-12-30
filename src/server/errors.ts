import type { ApiErrorBody, ApiErrorCode } from "@/lib/api-types";

const STATUS_BY_CODE: Record<ApiErrorCode, number> = {
  bad_request: 400,
  invalid_credentials: 401,
  unauthenticated: 401,
  forbidden: 403,
  not_found: 404,
  conflict: 409,
};

export class ApiError extends Error {
  constructor(
    readonly code: ApiErrorCode,
    message: string,
  ) {
    super(message);
  }
}

export function toErrorResponse(error: unknown): Response {
  if (!(error instanceof ApiError)) throw error;
  const body: ApiErrorBody = {
    error: { code: error.code, message: error.message },
  };
  return Response.json(body, { status: STATUS_BY_CODE[error.code] });
}
