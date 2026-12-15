import { type TFunction } from "i18next";
import { useGatewayTranslation } from "@/src/features/ai-gateway/hooks/useGatewayTranslation";

import { CustomTooltip } from "@/src/components/design-system/CustomTooltip/CustomTooltip";
import { formatGatewayBudgetUsd } from "@/src/features/ai-gateway/fns/formatGatewayBudgetUsd";
import { formatGatewaySpendBudget } from "@/src/features/ai-gateway/fns/formatGatewaySpendBudget";
import { formatGatewaySpendBudgetResetsAt } from "@/src/features/ai-gateway/fns/formatGatewaySpendBudgetResetsAt";
import type { GatewaySpendLimit } from "@/src/features/ai-gateway/types/gatewaySpendLimit";
import { GatewaySpendBudgetStatusDot } from "@/src/features/ai-gateway/components/GatewaySpendBudgetStatusDot/GatewaySpendBudgetStatusDot";
import { getGatewaySpendBudgetStatus } from "@/src/features/ai-gateway/fns/getGatewaySpendBudgetStatus";

const requestsBySubject = {
  key: "Requests with this key",
  user: "Requests with this user's keys",
  group: "Requests from members of this group",
  organization: "Requests in this organization",
} as const;

type Translate = TFunction<"ai-gateway">;

type GatewaySpendBudgetBadgeProps = {
  /** What the budget caps: one key, all keys of a user, or the whole organization. */
  subject: keyof typeof requestsBySubject;
  spendLimit: GatewaySpendLimit;
  /** Undefined while spend is not recorded, so only the budget is shown. */
  spentUsd: number | undefined;
  /** "amounts" leaves out the interval, for tables that show it in a column of its own. */
  format?: "withInterval" | "amounts";
};

export function GatewaySpendBudgetBadge({
  subject,
  spendLimit,
  spentUsd,
  format = "withInterval",
}: GatewaySpendBudgetBadgeProps) {
  const { t } = useGatewayTranslation();
  const limit =
    format === "amounts"
      ? formatGatewayBudgetUsd(spendLimit.limitUsd)
      : formatGatewaySpendBudget(spendLimit, t);
  const { title, description } = describeBudget(
    spendLimit,
    spentUsd,
    t(`requestsBySubject.${subject}`, {
      defaultValue: requestsBySubject[subject],
    }),
    t,
  );

  const status =
    spentUsd === undefined
      ? "ok"
      : getGatewaySpendBudgetStatus(spentUsd, spendLimit.limitUsd);
  const text =
    spentUsd === undefined
      ? limit
      : `${formatGatewayBudgetUsd(spentUsd)} / ${limit}`;

  return (
    <CustomTooltip
      content={
        <span className="flex flex-col gap-0.5">
          <span className="font-bold">{title}</span>
          <span className="text-muted-foreground text-xs">{description}</span>
        </span>
      }
    >
      {({ getTriggerProps }) => (
        <span
          {...getTriggerProps()}
          tabIndex={0}
          className="inline-flex items-center gap-1.5 font-mono text-xs"
        >
          {text}
          {status !== "ok" && <GatewaySpendBudgetStatusDot status={status} />}
        </span>
      )}
    </CustomTooltip>
  );
}

function describeBudget(
  { interval, limitUsd }: GatewaySpendBudgetBadgeProps["spendLimit"],
  spentUsd: number | undefined,
  requests: string,
  t: Translate,
) {
  if (spentUsd === undefined) {
    return {
      title: t("spendUnavailable", { defaultValue: "Spend unavailable" }),
      description: t("spendUnavailableDescription", {
        defaultValue:
          "Spend is counted only while gateway requests are recorded, so only the budget is shown.",
      }),
    };
  }
  const resetsAt = formatGatewaySpendBudgetResetsAt(interval);
  if (spentUsd >= limitUsd) {
    return {
      title: t("budgetReached", { defaultValue: "Budget reached" }),
      description: resetsAt
        ? t("budgetReachedResetsDescription", {
            defaultValue:
              "{{requests}} are rejected until the budget resets on {{resetsAt}}.",
            requests,
            resetsAt,
          })
        : t("budgetReachedDescription", {
            defaultValue:
              "{{requests}} are rejected until an admin raises or removes the budget.",
            requests,
          }),
    };
  }
  const used = t("budgetUsedPercent", {
    defaultValue: "{{percent}}% of the budget is used.",
    percent: Math.floor((spentUsd / limitUsd) * 100),
  });
  return {
    title:
      getGatewaySpendBudgetStatus(spentUsd, limitUsd) === "near"
        ? t("budgetNearlyReached", { defaultValue: "Budget nearly reached" })
        : t("withinBudget", { defaultValue: "Within budget" }),
    description: resetsAt
      ? t("budgetUsedResetsDescription", {
          defaultValue: "{{used}} It resets on {{resetsAt}}.",
          used,
          resetsAt,
        })
      : t("budgetUsedDescription", {
          defaultValue: "{{used}} It never resets.",
          used,
        }),
  };
}
