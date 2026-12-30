import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE, signIn } from "@/server/auth";
import { ApiError, toErrorResponse } from "@/server/errors";
import { startSimulator } from "@/server/simulator";

export async function POST(request: NextRequest) {
  try {
    const body: unknown = await request.json().catch(() => null);
    const { email, password } = (body ?? {}) as Record<string, unknown>;
    if (typeof email !== "string" || typeof password !== "string") {
      throw new ApiError("bad_request", "Email and password are required.");
    }

    const { token, user } = signIn(email, password);
    startSimulator();
    const response = NextResponse.json(user);
    response.cookies.set(SESSION_COOKIE, token, {
      httpOnly: true,
      sameSite: "lax",
      secure: request.nextUrl.protocol === "https:",
      path: "/",
    });
    return response;
  } catch (error) {
    return toErrorResponse(error);
  }
}
