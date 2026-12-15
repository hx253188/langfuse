import { type TFunction } from "i18next";
import { formatGatewaySpendBudget } from "@/src/features/ai-gateway/fns/formatGatewaySpendBudget";
import type { GatewaySpendLimit } from "@/src/features/ai-gateway/types/gatewaySpendLimit";

type Translate = TFunction<"ai-gateway">;

/** The default budget button's label: the default, or how to set one. */
export function formatGatewayDefaultBudgetLabel(
  defaultBudget: GatewaySpendLimit | null | undefined,
  t?: Translate,
) {
  if (!defaultBudget) {
    return (
      t?.("setDefaultBudget", { defaultValue: "Set default budget" }) ??
      "Set default budget"
    );
  }
  const limit = formatGatewaySpendBudget(defaultBudget, t);
  return (
    t?.("defaultBudgetLabel", { defaultValue: "Default: {{limit}}", limit }) ??
    `Default: ${limit}`
  );
}
