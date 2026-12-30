import type { NextRequest } from "next/server";
import { getUserForToken, requireUser, SESSION_COOKIE } from "@/server/auth";
import { subscribe } from "@/server/changes";
import { toErrorResponse } from "@/server/errors";

export async function GET(request: NextRequest) {
  try {
    requireUser(request);
  } catch (error) {
    return toErrorResponse(error);
  }

  const token = request.cookies.get(SESSION_COOKIE)?.value;
  const encoder = new TextEncoder();
  let unsubscribe = () => {};

  const stream = new ReadableStream<Uint8Array>({
    start(controller) {
      controller.enqueue(encoder.encode(": connected\n\n"));
      unsubscribe = subscribe((event) => {
        if (!getUserForToken(token)) {
          unsubscribe();
          controller.close();
          return;
        }
        controller.enqueue(
          encoder.encode(`data: ${JSON.stringify(event)}\n\n`),
        );
      });
    },
    cancel() {
      unsubscribe();
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache, no-transform",
    },
  });
}
