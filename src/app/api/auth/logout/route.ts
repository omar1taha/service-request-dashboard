import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE, signOut } from "@/server/auth";

export async function POST(request: NextRequest) {
  signOut(request.cookies.get(SESSION_COOKIE)?.value);
  const response = new NextResponse(null, { status: 204 });
  response.cookies.delete(SESSION_COOKIE);
  return response;
}
