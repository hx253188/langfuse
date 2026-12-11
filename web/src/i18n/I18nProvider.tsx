import { I18nextProvider } from "react-i18next";
import { useEffect, type ReactNode } from "react";
import type { i18n as I18nInstance } from "i18next";
import { createI18nInstance } from "./i18n";
import { getBrowserI18nInstance } from "./client";
import { isLocale, setLocaleCookie, type Locale } from "./locale-cookie";

/**
 * Renders children with the app i18next instance.
 *
 * Server: a fresh per-request instance seeded with the locale resolved from
 * the request cookie (via `_app.getInitialProps`), so SSR output already
 * carries the chosen language and hydration matches the first client render.
 *
 * Client: a shared module-level singleton initialized synchronously from the
 * same cookie. `languageChanged` writes the cookie back — the single cookie
 * write point — and updates `<html lang>` (external system: the document).
 */
export function I18nProvider({
  initialLocale,
  children,
}: {
  initialLocale?: Locale;
  children: ReactNode;
}) {
  // Direct computation, not state/memo: on the server every request renders
  // with its own fresh instance; on the client this returns the shared
  // singleton, so re-renders never reset the language mid-session.
  const instance: I18nInstance =
    typeof window === "undefined"
      ? createI18nInstance(initialLocale)
      : getBrowserI18nInstance();

  useEffect(() => {
    // The instance booted (and any `languageChanged` fired during init) before
    // this subscription existed, so align the document with the boot language
    // without persisting an implicit preference as a user choice.
    document.documentElement.lang = instance.language;
    const handleLanguageChanged = (lng: string) => {
      if (isLocale(lng)) {
        setLocaleCookie(lng);
        document.documentElement.lang = lng;
      }
    };
    instance.on("languageChanged", handleLanguageChanged);
    return () => {
      instance.off("languageChanged", handleLanguageChanged);
    };
  }, [instance]);

  return <I18nextProvider i18n={instance}>{children}</I18nextProvider>;
}
