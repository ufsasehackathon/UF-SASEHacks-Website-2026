/**
 * Paths that only make sense with login open: sign-in, its callback, and the dashboards.
 * While NEXT_PUBLIC_LOGIN_ENABLED is off, the middleware sends them home (server actions are
 * posted to these paths too, so they're blocked as well).
 */
const LOGIN_ONLY_PREFIXES = ["/login", "/auth", "/portal", "/staff", "/judge"];

export function isLoginOnlyPath(pathname: string): boolean {
  return LOGIN_ONLY_PREFIXES.some((p) => pathname === p || pathname.startsWith(`${p}/`));
}
