import type { NextRequest } from "next/server";
import { requireUser } from "@/server/auth";
import { toErrorResponse } from "@/server/errors";
import { getRequest } from "@/server/requests";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    requireUser(request);
    const { id } = await params;
    return Response.json(getRequest(id));
  } catch (error) {
    return toErrorResponse(error);
  }
}
