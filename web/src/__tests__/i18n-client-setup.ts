import { setI18n } from "react-i18next";

import { getBrowserI18nInstance } from "@/src/i18n/client";

/**
 * Client tests render translated components outside the I18nProvider, so
 * plain `useTranslation` would fall back to an uninitialized global instance
 * whose `t` returns raw keys without interpolating `defaultValue`. Register
 * the browser singleton as the default; language stays English (see the
 * language pinning convention in the localization notes).
 */
try {
  setI18n(getBrowserI18nInstance());
} catch {
  // Node-environment projects have no DOM for cookie detection; keep the
  // previous behavior (uninitialized default instance) for those suites.
}
