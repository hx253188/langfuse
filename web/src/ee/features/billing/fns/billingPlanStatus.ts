import type { TFunction } from "i18next";

import { formatBillingDay } from "@/src/ee/features/billing/utils/formatBillingDate";

export type BillingPlanStatus = {
  label: string;
  color: "info" | "filled" | "error" | "warning" | "success";
};

/**
 * The badge beside the plan name. A paid plan has none until its subscription
 * details have loaded, so a failed or pending request never reads as "Active"
 * or "Payment needed". A plan being activated after checkout has none either,
 * so the card never says "Free" under the activation banner.
 */
export function billingPlanStatus({
  plan,
  isActivating,
  hasActiveSubscription,
  hasSubscriptionInfo,
  hasValidPaymentMethod,
  cancellationDate,
  planSwitchDate,
  t,
}: {
  plan: string | undefined;
  isActivating: boolean;
  hasActiveSubscription: boolean;
  hasSubscriptionInfo: boolean;
  hasValidPaymentMethod: boolean;
  cancellationDate: Date | null | undefined;
  planSwitchDate: Date | null | undefined;
  t: TFunction<"settings">;
}): BillingPlanStatus | null {
  if (isActivating) return null;
  if (plan === "cloud:enterprise-trial")
    return {
      label: t("billingPlanStatus.trial", { defaultValue: "Trial" }),
      color: "info",
    };
  if (!hasActiveSubscription)
    return {
      label: t("billingPlanStatus.free", { defaultValue: "Free" }),
      color: "filled",
    };
  if (!hasSubscriptionInfo) return null;
  if (!hasValidPaymentMethod)
    return {
      label: t("billingPlanStatus.paymentNeeded", {
        defaultValue: "Payment needed",
      }),
      color: "error",
    };
  if (cancellationDate) {
    return {
      label: t("billingPlanStatus.ends", {
        defaultValue: "Ends {{date}}",
        date: formatBillingDay(cancellationDate),
      }),
      color: "warning",
    };
  }
  if (planSwitchDate) {
    return {
      label: t("billingPlanStatus.switches", {
        defaultValue: "Switches {{date}}",
        date: formatBillingDay(planSwitchDate),
      }),
      color: "warning",
    };
  }
  return {
    label: t("billingPlanStatus.active", { defaultValue: "Active" }),
    color: "success",
  };
}
