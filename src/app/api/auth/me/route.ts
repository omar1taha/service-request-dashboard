import type { NextRequest } from "next/server";
import { requireUser } from "@/server/auth";
import { toErrorResponse } from "@/server/errors";

export async function GET(request: NextRequest) {
  try {
    return Response.json(requireUser(request));
  } catch (error) {
    return toErrorResponse(error);
  }
}
