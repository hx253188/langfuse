import type { TFunction } from "i18next";
import { type Status } from "@/src/components/ui/StatusBadge/StatusBadge";
import { type RouterOutputs } from "@/src/utils/api";
import { costFormatter } from "@/src/utils/numbers";
import {
  type TopicExecution,
  type TopicExecutionStatus,
} from "@langfuse/shared/topics";

export type TopicRunCost =
  RouterOutputs["topics"]["executionCostBreakdown"][string];

export type TopicRunWithCost = TopicExecution & {
  costBreakdown?: TopicRunCost | null;
};

type TopicLabelsT = TFunction<"nav">;

/** A run's name in History: snapshots carry their own name. */
export function runLabel(
  input: { analysis: { label: string } },
  t?: TopicLabelsT,
) {
  if (!t) return `Snapshot · ${input.analysis.label}`;
  return t("snapshotRunLabel", {
    defaultValue: "Snapshot · {{label}}",
    label: input.analysis.label,
  });
}

export const executionLabelKeys: Record<TopicExecutionStatus, string> = {
  queued: "runStatusQueued",
  running: "runStatusRunning",
  completed: "runStatusComplete",
  completed_with_errors: "runStatusDoneWithIssues",
  failed: "runStatusFailed",
};

export const executionLabels: Record<TopicExecutionStatus, string> = {
  queued: "Queued",
  running: "Running",
  completed: "Complete",
  completed_with_errors: "Done with issues",
  failed: "Failed",
};

export const executionLabel = (status: TopicExecutionStatus, t: TopicLabelsT) =>
  t(executionLabelKeys[status], {
    defaultValue: executionLabels[status],
  });

/** StatusBadge types, so run statuses share the app-wide status colours. */
export const executionBadgeTypes: Record<TopicExecutionStatus, Status> = {
  queued: "queued",
  running: "running",
  completed: "completed",
  completed_with_errors: "partial",
  failed: "failed",
};

export const busy = (status: string) =>
  status === "queued" || status === "running";

export const estimatedTopicCostKey = "estimatedCostLabel";
export const estimatedTopicCostLabel = "Estimated cost:";

export const estimatedTopicCostDescription =
  "Missing prices or failed calls can make this estimate too low. Duplicate records can make it too high. Summary and embedding calls split their cost across results. Each result belongs to its snapshot or is shared equally by the live maps that requested it. Later reuse is free. Naming costs belong to the run that created the topic version. Please confirm with your model provider.";

export function createsSummaries(input: { analysis: { summarize?: unknown } }) {
  return Boolean(input.analysis.summarize);
}

export function formatTopicCost(
  cost: number | null | undefined,
  t?: TopicLabelsT,
) {
  if (cost === undefined)
    return t ? t("loadingEllipsis", { defaultValue: "Loading…" }) : "Loading…";
  if (cost === null)
    return t
      ? t("unavailable", { defaultValue: "Unavailable" })
      : "Unavailable";
  return `~${costFormatter(cost)}`;
}

export function formatTopicRunCost(
  costs: TopicRunCost | null | undefined,
  t?: TopicLabelsT,
) {
  if (costs == null) return formatTopicCost(costs, t);
  const { summaries, naming } = costs;
  if (summaries === null && naming === null) return formatTopicCost(null, t);
  return formatTopicCost((summaries ?? 0) + (naming ?? 0), t);
}
