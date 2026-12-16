import { createInstance, type i18n as I18nInstance } from "i18next";
import { resources } from "./resources";
import { DEFAULT_LOCALE, type Locale } from "./locale-cookie";

export const I18N_NAMESPACES = [
  "common",
  "nav",
  "auth",
  "table",
  "traces",
  "sessions",
  "dashboards",
  "prompts",
  "datasets",
  "settings",
  "monitors",
  "evals",
  "experiments",
  "ai-gateway",
  "notifications",
  "in-app-agent",
] as const;

// Inline resources make initialization synchronous (i18next ≥27 always
// resolves bundled resources during `init`), so the server render and the
// first client render resolve translations from the same loaded state —
// no key flash, no hydration mismatch.
export function createI18nInstance(lng: Locale = DEFAULT_LOCALE): I18nInstance {
  const instance = createInstance({
    resources,
    lng,
    fallbackLng: "en",
    defaultNS: "common",
    ns: [...I18N_NAMESPACES],
    // React already escapes user content; double-escaping would corrupt
    // translated strings containing quotes.
    interpolation: { escapeValue: false },
    react: { useSuspense: false },
  });
  instance.init();
  return instance;
}
