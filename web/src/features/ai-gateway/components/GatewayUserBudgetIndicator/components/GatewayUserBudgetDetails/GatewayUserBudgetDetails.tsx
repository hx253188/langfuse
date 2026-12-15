import { type TFunction } from "i18next";
import { useGatewayTranslation } from "@/src/features/ai-gateway/hooks/useGatewayTranslation";

import { Progress } from "@/src/components/design-system/Progress/Progress";
import type { GatewaySpendBudgetInterval } from "@/src/features/ai-gateway/constants/gatewaySpendBudgetIntervalOptions";
import { formatGatewaySpendBudgetResetsAt } from "@/src/features/ai-gateway/fns/formatGatewaySpendBudgetResetsAt";
import {
  getGatewaySpendLimitWindowEnd,
  getGatewaySpendLimitWindowStart,
} from "@/src/features/ai-gateway/fns/gatewaySpendLimitWindow";
import { usdFormatter } from "@/src/utils/numbers";

const BUDGET_TITLE_BY_INTERVAL: Record<GatewaySpendBudgetInterval, string> = {
  DAILY: "Daily budget",
  WEEKLY: "Weekly budget",
  MONTHLY: "Monthly budget",
  TOTAL: "Total budget",
};

/** Popover details for the caller's user-level AI Gateway spend budget. */
export function GatewayUserBudgetDetails({
  interval,
  limitUsd,
  spentUsd,
}: GatewayUserBudgetDetailsProps) {
  const { t } = useGatewayTranslation();
  const title = t(`budgetTitleByInterval.${interval}`, {
    defaultValue: BUDGET_TITLE_BY_INTERVAL[interval],
  });
  const resetLabel = formatShortResetLabel(interval, t);
  const fullResetAt = formatGatewaySpendBudgetResetsAt(interval);
  const usedPercent = getUsedPercent(spentUsd, limitUsd);

  return (
    <div className="flex w-72 flex-col gap-3 p-4">
      <div className="flex items-baseline justify-between gap-2">
        <span className="text-sm font-bold">{title}</span>
        <span
          className="text-muted-foreground text-xs"
          title={
            fullResetAt
              ? t("resetsAt", {
                  defaultValue: "Resets {{date}}",
                  date: fullResetAt,
                })
              : undefined
          }
        >
          {resetLabel}
        </span>
      </div>
      <Progress value={usedPercent} />
      <div className="flex items-baseline justify-between gap-2">
        <span className="font-mono text-sm">
          {t("spentAmount", {
            defaultValue: "{{amount}} spent",
            amount: usdFormatter(spentUsd, 2, 2),
          })}
        </span>
        <span className="text-muted-foreground text-sm">
          {t("ofLimit", {
            defaultValue: "of {{limit}}",
            limit: formatLimitUsd(limitUsd),
          })}
        </span>
      </div>
    </div>
  );
}

function formatShortResetLabel(
  interval: GatewaySpendBudgetInterval,
  t: TFunction<"ai-gateway">,
) {
  const resetsAt = getGatewaySpendLimitWindowEnd(
    interval,
    getGatewaySpendLimitWindowStart(interval),
  );
  if (!resetsAt) {
    return t("neverResets", { defaultValue: "Never resets" });
  }
  const formatted = resetsAt.toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
  });
  return t("resetsAt", { defaultValue: "Resets {{date}}", date: formatted });
}

function getUsedPercent(spentUsd: number, limitUsd: number) {
  if (limitUsd <= 0) return 100;
  return Math.min(100, Math.max(0, (spentUsd / limitUsd) * 100));
}

function formatLimitUsd(limitUsd: number) {
  return Number.isInteger(limitUsd)
    ? usdFormatter(limitUsd, 0, 0)
    : usdFormatter(limitUsd, 2, 2);
}

export type GatewayUserBudgetDetailsProps = {
  interval: GatewaySpendBudgetInterval;
  limitUsd: number;
  spentUsd: number;
};
