import { getI18n } from "react-i18next";

type ColumnTranslate = (
  key: string,
  options?: { defaultValue?: string } & Record<string, unknown>,
) => string;

const fallbackTranslate: ColumnTranslate = (key, options) =>
  options?.defaultValue ?? key;

/**
 * Translation function for non-component factories (column creators), where
 * hooks are unavailable. Resolves the provider instance when one is
 * initialized and falls back to the defaultValue, so stories and client tests
 * render English. The strict per-namespace key typing is intentionally
 * loosened: factory call sites translate keys built at runtime.
 */
export function getColumnTranslate(
  namespace: "table" | "common",
): ColumnTranslate {
  const i18n = getI18n();
  if (i18n?.isInitialized) {
    const fixed = i18n.getFixedT(null, namespace) as unknown as ColumnTranslate;
    return (key, options) => fixed(key, options);
  }
  return fallbackTranslate;
}
