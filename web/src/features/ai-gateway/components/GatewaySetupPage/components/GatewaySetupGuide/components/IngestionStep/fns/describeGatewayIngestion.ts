import type { GatewayIngestionMode } from "@langfuse/shared";
import type { TFunction } from "i18next";

import type {
  GatewayConfig,
  GatewayProject,
} from "@/src/features/ai-gateway/components/GatewaySetupPage/types/gatewaySetup";

const INGESTION_SUMMARY_DEFAULTS: Record<GatewayIngestionMode, string> = {
  NONE: "Not recording gateway traffic",
  USAGE: "Recording usage only",
  FULL: "Recording full requests and responses",
};

/** One-line summary of a saved config, e.g. `Recording usage only in project "ai-gateway"`. */
export function describeGatewayIngestion({
  config,
  projects,
  t,
}: {
  config: GatewayConfig;
  projects: GatewayProject[];
  t: TFunction<"ai-gateway">;
}) {
  const summary = t(`ingestionSummary${config.ingestionMode}`, {
    defaultValue: INGESTION_SUMMARY_DEFAULTS[config.ingestionMode],
  });
  const project = projects.find(
    (candidate) => candidate.id === config.defaultIngestionProjectId,
  );
  if (config.ingestionMode === "NONE" || !project) return summary;
  return t("ingestionSummaryInProject", {
    defaultValue: '{{summary}} in project "{{project}}"',
    summary,
    project: project.name,
  });
}
