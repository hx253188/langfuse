// Single source of truth for the UI locale across SSR and browser.
// Cookie first (explicit user choice), then the browser's language
// preference, then English. Self-hosted deployments often run plain HTTP,
// so the cookie carries no `Secure` attribute.

export const LOCALE_COOKIE = "lf_locale";
export const LOCALES = ["en", "zh"] as const;
export type Locale = (typeof LOCALES)[number];
export const DEFAULT_LOCALE: Locale = "en";
export const LOCALE_COOKIE_MAX_AGE_SECONDS = 60 * 60 * 24 * 365;

export function isLocale(value: string | undefined | null): value is Locale {
  return LOCALES.includes(value as Locale);
}

export function parseLocaleCookie(
  cookieHeader?: string | null,
): Locale | undefined {
  if (!cookieHeader) return undefined;
  const escapedName = LOCALE_COOKIE.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const match = cookieHeader.match(
    new RegExp(`(?:^|;\\s*)${escapedName}=([^;]*)`),
  );
  const value = match?.[1] ? decodeURIComponent(match[1]).trim() : undefined;
  return isLocale(value) ? value : undefined;
}

export function setLocaleCookie(locale: Locale): void {
  document.cookie = `${LOCALE_COOKIE}=${locale};path=/;max-age=${LOCALE_COOKIE_MAX_AGE_SECONDS};samesite=lax`;
}

// `Accept-Language` (server) and `navigator.languages` (client) carry the
// same browser preference, so SSR and hydration detect the same locale on a
// first visit without a cookie.
export function detectLocaleFromAcceptLanguage(
  header?: string | null,
): Locale | undefined {
  if (!header) return undefined;
  const languages = header
    .split(",")
    .map((part) => part.trim().split(";")[0]?.toLowerCase() ?? "");
  if (languages.some((l) => l === "zh" || l.startsWith("zh-"))) return "zh";
  if (languages.some((l) => l === "en" || l.startsWith("en-"))) return "en";
  return undefined;
}
