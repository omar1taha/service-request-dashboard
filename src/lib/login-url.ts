export function safeReturnPath(value: string | null): string {
  if (!value?.startsWith("/")) return "/";
  const base = "http://app.invalid";
  try {
    const url = new URL(value, base);
    if (url.origin !== base || url.pathname === "/login") return "/";
    return url.pathname + url.search;
  } catch {
    return "/";
  }
}

export function loginUrl(returnTo: string, expired: boolean): string {
  const params = new URLSearchParams();
  if (expired) params.set("reason", "expired");
  const path = safeReturnPath(returnTo);
  if (path !== "/") params.set("next", path);
  const query = params.toString();
  return query ? `/login?${query}` : "/login";
}
