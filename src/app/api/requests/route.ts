import type { NextRequest } from "next/server";
import { requireUser } from "@/server/auth";
import { toErrorResponse } from "@/server/errors";
import { listRequests, parseListQuery } from "@/server/requests";

export async function GET(request: NextRequest) {
  try {
    requireUser(request);
    return Response.json(
      listRequests(parseListQuery(request.nextUrl.searchParams)),
    );
  } catch (error) {
    return toErrorResponse(error);
  }
}
