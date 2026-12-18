import { useMemo } from "react";
import { useTranslation } from "react-i18next";
import Link from "next/link";
import {
  getEvaluatorBlockMetadata,
  type EvaluatorBlockReason,
} from "@langfuse/shared";
import { BadgeShell } from "@/src/components/design-system/Badge/Badge";
import { HoverCard } from "@/src/components/design-system/HoverCard/HoverCard";

type ExecutionSummary = { total: number; failed: number };

function getStatus({
  ruleCount,
  summary,
  blocked,
}: {
  ruleCount: number;
  summary: ExecutionSummary | undefined;
  blocked: boolean;
}) {
  if (blocked) return "Blocked";
  if (ruleCount === 0) return "Inactive";
  if (!summary) return "Unknown";
  if (summary.total === 0) return "Inactive";
  if (summary.failed === 0) return "Healthy";
  return summary.failed / summary.total >= 0.5 ? "Failing" : "Degraded";
}

const colors = {
  Blocked: "error",
  Inactive: "filled",
  Healthy: "success",
  Degraded: "warning",
  Failing: "error",
  Unknown: "filled",
} as const;

/** Displays evaluator health from the most recent execution traces of the last seven days. */
export function EvaluatorStatusBadge({
  ruleCount,
  summary,
  blocked = false,
  blockReason = null,
  blockMessage = null,
  executionsHref,
}: {
  ruleCount: number;
  summary: ExecutionSummary | undefined;
  blocked?: boolean;
  blockReason?: EvaluatorBlockReason | null;
  blockMessage?: string | null;
  executionsHref: string | null;
}) {
  const { t } = useTranslation("evals");
  const status = getStatus({ ruleCount, summary, blocked });
  const statusLabel = {
    Blocked: t("statusBlocked", { defaultValue: "Blocked" }),
    Inactive: t("statusInactive", { defaultValue: "Inactive" }),
    Healthy: t("statusHealthy", { defaultValue: "Healthy" }),
    Degraded: t("statusDegraded", { defaultValue: "Degraded" }),
    Failing: t("statusFailing", { defaultValue: "Failing" }),
    Unknown: "—",
  }[status];
  const explanation = useMemo(() => {
    if (status === "Blocked") {
      return (
        blockMessage ??
        (blockReason
          ? getEvaluatorBlockMetadata(blockReason).message
          : t("statusBlockedExplanation", {
              defaultValue: "This evaluator is blocked.",
            }))
      );
    }
    if (ruleCount === 0) {
      return t("statusNoRuleExplanation", {
        defaultValue: "No rule is attached to this evaluator.",
      });
    }
    if (status === "Unknown") {
      return t("statusUnknownExplanation", {
        defaultValue: "Execution status is unavailable.",
      });
    }
    if (status === "Inactive") {
      return t("statusInactiveExplanation", {
        defaultValue: "No execution traces in the last 7 days.",
      });
    }
    if (status === "Healthy") {
      return summary?.total === 1
        ? t("statusHealthySingleExplanation", {
            defaultValue: "The only run in the last 7 days passed.",
          })
        : t("statusHealthyPluralExplanation", {
            defaultValue: `The ${summary?.total} most recent runs in the last 7 days passed.`,
            total: summary?.total,
          });
    }
    return t("statusFailingExplanation", {
      defaultValue: `${summary?.failed} of the ${summary?.total} most recent execution traces in the last 7 days failed.`,
      failed: summary?.failed,
      total: summary?.total,
    });
  }, [status, blockMessage, blockReason, ruleCount, summary, t]);

  const badge = (
    <BadgeShell color={colors[status]}>
      <span className="uppercase">{statusLabel}</span>
    </BadgeShell>
  );

  return (
    <HoverCard
      openDelay={200}
      placement="bottom-start"
      content={
        <div className="w-80 p-3 text-sm">
          <p>{explanation}</p>
          {executionsHref && (
            <Link
              href={executionsHref}
              onClick={(event) => event.stopPropagation()}
              className="text-primary mt-2 inline-block underline"
            >
              {t("viewExecutions", { defaultValue: "View executions" })}
            </Link>
          )}
        </div>
      }
    >
      {({ getTriggerProps }) =>
        executionsHref ? (
          <Link
            {...getTriggerProps({
              onClick: (event) => event.stopPropagation(),
            })}
            href={executionsHref}
            aria-label={t("viewExecutionsForStatus", {
              defaultValue: `View executions: ${statusLabel}`,
              status: statusLabel,
            })}
            className="focus-visible:ring-ring inline-flex rounded-sm focus-visible:ring-2 focus-visible:outline-none"
          >
            {badge}
          </Link>
        ) : (
          <span className="inline-flex" tabIndex={0} {...getTriggerProps()}>
            {badge}
          </span>
        )
      }
    </HoverCard>
  );
}
