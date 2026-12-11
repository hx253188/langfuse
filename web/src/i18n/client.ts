// Browser-side i18next singleton. Initialized synchronously on first use so
// the first client render resolves the same language the server rendered.
import type { i18n as I18nInstance } from "i18next";
import { createI18nInstance } from "./i18n";
import {
  DEFAULT_LOCALE,
  detectLocaleFromAcceptLanguage,
  parseLocaleCookie,
  type Locale,
} from "./locale-cookie";

let browserInstance: I18nInstance | undefined;

// `navigator.languages` mirrors the `Accept-Language` header the server saw,
// so both sides detect the same locale on a first visit without a cookie.
function detectBrowserLocale(): Locale {
  const cookieLocale = parseLocaleCookie(document.cookie);
  if (cookieLocale) return cookieLocale;
  const preferred =
    typeof navigator !== "undefined"
      ? (navigator.languages ?? [navigator.language])
      : [];
  return detectLocaleFromAcceptLanguage(preferred.join(",")) ?? DEFAULT_LOCALE;
}

export function getBrowserI18nInstance(): I18nInstance {
  if (!browserInstance) {
    browserInstance = createI18nInstance(detectBrowserLocale());
  }
  return browserInstance;
}
