import { randomBytes } from "node:crypto";
import type { NextRequest } from "next/server";
import type { Role, User } from "@/lib/api-types";
import { ApiError } from "./errors";
import { getStore } from "./store";

export const SESSION_COOKIE = "srd_final_session";

const DEFAULT_SESSION_SECONDS = 30 * 60;
const SESSION_DURATION_MS =
  (Number(process.env.SESSION_DURATION_SECONDS) || DEFAULT_SESSION_SECONDS) *
  1000;

const TEST_ACCOUNTS: (User & { password: string })[] = [
  {
    id: "USR-1",
    name: "Test Admin",
    email: "admin@example.com",
    role: "admin",
    password: "admin-test",
  },
  {
    id: "USR-2",
    name: "Test Viewer",
    email: "viewer@example.com",
    role: "viewer",
    password: "viewer-test",
  },
];

function toUser({ id, name, email, role }: User): User {
  return { id, name, email, role };
}

export function signIn(
  email: string,
  password: string,
): { token: string; user: User } {
  const account = TEST_ACCOUNTS.find(
    (candidate) =>
      candidate.email === email.trim().toLowerCase() &&
      candidate.password === password,
  );
  if (!account) {
    throw new ApiError("invalid_credentials", "Incorrect email or password.");
  }

  const token = randomBytes(32).toString("base64url");
  getStore().sessions.set(token, {
    userId: account.id,
    expiresAt: Date.now() + SESSION_DURATION_MS,
  });
  return { token, user: toUser(account) };
}

export function signOut(token: string | undefined): void {
  if (token) getStore().sessions.delete(token);
}

export function getUserForToken(token: string | undefined): User | null {
  if (!token) return null;
  const { sessions } = getStore();
  const session = sessions.get(token);
  if (!session) return null;
  if (session.expiresAt <= Date.now()) {
    sessions.delete(token);
    return null;
  }
  const account = TEST_ACCOUNTS.find(({ id }) => id === session.userId);
  return account ? toUser(account) : null;
}

export function requireUser(request: NextRequest): User {
  const user = getUserForToken(request.cookies.get(SESSION_COOKIE)?.value);
  if (!user) {
    throw new ApiError("unauthenticated", "Sign in to continue.");
  }
  return user;
}

export function requireRole(request: NextRequest, role: Role): User {
  const user = requireUser(request);
  if (user.role !== role) {
    throw new ApiError("forbidden", "You do not have permission to do this.");
  }
  return user;
}
