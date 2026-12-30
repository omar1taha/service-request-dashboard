import { NextRequest } from "next/server";
import type { Role } from "@/lib/api-types";
import { SESSION_COOKIE, signIn } from "./auth";

export function resetStore(): void {
  delete (globalThis as { __mockStore?: unknown }).__mockStore;
}

export function apiRequest(
  path: string,
  role: Role | null,
  init: { method?: string } = {},
): NextRequest {
  const headers = new Headers();
  if (role) {
    const { token } = signIn(`${role}@example.com`, `${role}-test`);
    headers.set("cookie", `${SESSION_COOKIE}=${token}`);
  }
  return new NextRequest(`http://localhost/api${path}`, { ...init, headers });
}
