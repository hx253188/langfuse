import { type TFunction } from "i18next";
import { formatGatewayBudgetUsd } from "@/src/features/ai-gateway/fns/formatGatewayBudgetUsd";
import { formatGatewaySpendBudget } from "@/src/features/ai-gateway/fns/formatGatewaySpendBudget";
import type { GatewaySpendLimit } from "@/src/features/ai-gateway/types/gatewaySpendLimit";

type Translate = TFunction<"ai-gateway">;

/** The organization budget button's label: spend and budget, how to set one, or neither while it is unknown. */
export function formatGatewayOrganizationBudgetLabel(
  budget:
    | { spendLimit: GatewaySpendLimit; spentUsd: number | undefined }
    | null
    | undefined,
  t?: Translate,
) {
  if (budget === undefined) {
    return (
      t?.("organizationBudget", { defaultValue: "Organization budget" }) ??
      "Organization budget"
    );
  }
  if (budget === null) {
    return (
      t?.("setOrganizationBudget", {
        defaultValue: "Set organization budget",
      }) ?? "Set organization budget"
    );
  }
  const limit = formatGatewaySpendBudget(budget.spendLimit, t);
  if (budget.spentUsd === undefined) {
    return (
      t?.("organizationBudgetLabel", {
        defaultValue: "Organization: {{limit}}",
        limit,
      }) ?? `Organization: ${limit}`
    );
  }
  return (
    t?.("organizationBudgetSpendLabel", {
      defaultValue: "Organization: {{spent}} / {{limit}}",
      spent: formatGatewayBudgetUsd(budget.spentUsd),
      limit,
    }) ?? `Organization: ${formatGatewayBudgetUsd(budget.spentUsd)} / ${limit}`
  );
}
