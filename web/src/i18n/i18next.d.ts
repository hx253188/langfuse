// Key autocomplete and compile-time spell check for `t()`: the English
// catalogs are the type source, so a key missing from `locales/en/*.json`
// fails typecheck.
import type common from "./locales/en/common.json";
import type nav from "./locales/en/nav.json";
import type auth from "./locales/en/auth.json";
import type table from "./locales/en/table.json";
import type traces from "./locales/en/traces.json";
import type sessions from "./locales/en/sessions.json";
import type dashboards from "./locales/en/dashboards.json";
import type prompts from "./locales/en/prompts.json";
import type datasets from "./locales/en/datasets.json";
import type settings from "./locales/en/settings.json";
import type monitors from "./locales/en/monitors.json";
import type evals from "./locales/en/evals.json";
import type experiments from "./locales/en/experiments.json";
import type aiGateway from "./locales/en/ai-gateway.json";
import type notifications from "./locales/en/notifications.json";
import type inAppAgent from "./locales/en/in-app-agent.json";

declare module "i18next" {
  interface CustomTypeOptions {
    defaultNS: "common";
    resources: {
      common: typeof common;
      nav: typeof nav;
      auth: typeof auth;
      table: typeof table;
      traces: typeof traces;
      sessions: typeof sessions;
      dashboards: typeof dashboards;
      prompts: typeof prompts;
      datasets: typeof datasets;
      settings: typeof settings;
      monitors: typeof monitors;
      evals: typeof evals;
      experiments: typeof experiments;
      "ai-gateway": typeof aiGateway;
      notifications: typeof notifications;
      "in-app-agent": typeof inAppAgent;
    };
  }
}
