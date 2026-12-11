// Key autocomplete and compile-time spell check for `t()`: the English
// catalogs are the type source, so a key missing from `locales/en/*.json`
// fails typecheck.
import type common from "./locales/en/common.json";
import type nav from "./locales/en/nav.json";
import type auth from "./locales/en/auth.json";
import type table from "./locales/en/table.json";
import type traces from "./locales/en/traces.json";
import type notifications from "./locales/en/notifications.json";

declare module "i18next" {
  interface CustomTypeOptions {
    defaultNS: "common";
    resources: {
      common: typeof common;
      nav: typeof nav;
      auth: typeof auth;
      table: typeof table;
      traces: typeof traces;
      notifications: typeof notifications;
    };
  }
}
