import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import type { User } from "@/lib/api-types";
import { loginUrl } from "@/lib/login-url";
import { getUserForToken, SESSION_COOKIE } from "./auth";

export async function getPageUser(): Promise<User | null> {
  const cookieStore = await cookies();
  return getUserForToken(cookieStore.get(SESSION_COOKIE)?.value);
}

export async function requirePageUser(returnTo: string): Promise<User> {
  const user = await getPageUser();
  if (user) return user;
  const hadSession = (await cookies()).has(SESSION_COOKIE);
  redirect(loginUrl(returnTo, hadSession));
}
