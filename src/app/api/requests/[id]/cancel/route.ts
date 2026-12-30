import type { NextRequest } from "next/server";
import { requireRole } from "@/server/auth";
import { toErrorResponse } from "@/server/errors";
import { cancelRequest } from "@/server/requests";

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    requireRole(request, "admin");
    const { id } = await params;
    return Response.json(cancelRequest(id));
  } catch (error) {
    return toErrorResponse(error);
  }
}
