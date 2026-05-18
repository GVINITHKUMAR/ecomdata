/** Cookie name read by middleware for route redirects (not a security token). */
export const AUTH_COOKIE_NAME = "ecomdata-auth";

const REMEMBER_MAX_AGE = 60 * 60 * 24 * 30; // 30 days

export function setAuthCookie(rememberMe: boolean): void {
  if (typeof document === "undefined") return;

  const base = `${AUTH_COOKIE_NAME}=1; path=/; SameSite=Lax`;
  document.cookie = rememberMe
    ? `${base}; max-age=${REMEMBER_MAX_AGE}`
    : base;
}

export function clearAuthCookie(): void {
  if (typeof document === "undefined") return;
  document.cookie = `${AUTH_COOKIE_NAME}=; path=/; max-age=0; SameSite=Lax`;
}
