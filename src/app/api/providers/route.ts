import type { NextRequest } from "next/server";
import type { Provider } from "@/lib/api-types";
import { requireUser } from "@/server/auth";
import { toErrorResponse } from "@/server/errors";
import { getStore } from "@/server/store";

export async function GET(request: NextRequest) {
  try {
    requireUser(request);
    const providers: Provider[] = [...getStore().providers.values()];
    return Response.json(providers);
  } catch (error) {
    return toErrorResponse(error);
  }
}
