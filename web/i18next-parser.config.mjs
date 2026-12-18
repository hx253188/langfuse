/**
 * i18next-parser: scans `t()` calls and maintains the catalogs.
 *
 * Workflow: write `t("ns:key", "English text")` in code → run
 * `pnpm --filter web run i18n:extract` → `en` JSON gets the key with the
 * call-site default value as its text → translate the value in `zh` JSON.
 *
 * The `en` value comes from the second argument of `t()` (the default
 * value), so the English text stays single-sourced in code and the catalog
 * never drifts from the UI. Keys without a call-site default fall back to
 * the key path as their `en` value — visible as a missing-translation
 * signal in the UI. Dynamic keys (`t(\`filter.${column}\`, { defaultValue })`)
 * cannot be parsed; add their `zh` entries by hand and rely on the
 * call-site `defaultValue` for `en`.
 */
const config = {
  // Only `en` is machine-generated (the key master). `zh` catalogs are
  // hand-maintained and carry translated keys only — an absent key falls
  // back to `en` at runtime, so parser-emitted empty values must never
  // reach the zh files (an empty string would suppress the fallback).
  locales: ["en"],
  namespaceSeparator: ":",
  keySeparator: ".",
  input: ["src/**/*.{ts,tsx}"],
  output: "src/i18n/locales/$LOCALE/$NAMESPACE.json",
  keepRemoved: false,
  /**
   * @param {string} locale
   * @param {string} namespace
   * @param {string} key
   * @param {string | undefined} value - default value parsed from the t() call site
   */
  defaultValue: (locale, namespace, key, value) =>
    locale === "en" ? (value ?? key) : "",
};
export default config;
