import type { TFunction } from "i18next";

import {
  type CloudPlan,
  cloudPlans,
  pricingPlans,
} from "@/src/ee/features/billing/constants/pricingPlans";
import { formatPlanPrice } from "@/src/ee/features/billing/fns/formatPlanPrice";
import { type PlanPickerAction } from "@/src/ee/features/billing/fns/planPickerAction";
import { type PlanPickerSubscription } from "@/src/ee/features/billing/types/PlanPickerSubscription";

export type PlanDueCell = { label: string; value: string };

const priceWithUsage = (plan: CloudPlan, t: TFunction<"settings">): string =>
  pricingPlans[plan].monthlyPrice === 0
    ? t("planDue.free", { defaultValue: "Free" })
    : t("planDue.plusUsage", {
        defaultValue: "{{price}} plus usage",
        price: formatPlanPrice(plan),
      });

const planAfterPeriod = (
  currentPlan: CloudPlan,
  pending: PlanPickerSubscription["pending"],
): CloudPlan | null => {
  if (pending === null) return currentPlan;
  switch (pending.kind) {
    case "cancel":
      return "cloud:hobby";
    case "switch":
      return pending.to;
  }
};

// A change blocked by a missing payment method, as it goes through once one is added.
const changeOnceUnblocked = (
  currentPlan: CloudPlan,
  pickedPlan: CloudPlan,
  isLegacy: boolean,
): PlanPickerAction => {
  if (isLegacy) return "switch-now";
  return cloudPlans.indexOf(pickedPlan) > cloudPlans.indexOf(currentPlan)
    ? "upgrade"
    : "downgrade";
};

/** The two cells above the picker's buttons: what is due today and what the plan costs from when. */
export function planChangeDue(
  action: PlanPickerAction,
  currentPlan: CloudPlan,
  pickedPlan: CloudPlan,
  subscription: Pick<
    PlanPickerSubscription,
    "pending" | "periodEnd" | "isLegacy"
  >,
  t: TFunction<"settings">,
): ReadonlyArray<PlanDueCell> {
  const { pending, periodEnd } = subscription;
  const fromPeriodEnd = periodEnd
    ? t("planDue.fromDate", {
        defaultValue: "From {{date}}",
        date: periodEnd,
      })
    : t("planDue.fromNextPeriod", { defaultValue: "From the next period" });
  const picked = pricingPlans[pickedPlan];
  const current = pricingPlans[currentPlan];
  const after = planAfterPeriod(currentPlan, pending);

  switch (action) {
    case "checkout":
      return [
        {
          label: t("planDue.dueToday", { defaultValue: "Due today" }),
          value: t("planDue.checkoutPrice", {
            defaultValue: "{{price}}, at checkout",
            price: `$${picked.monthlyPrice.toLocaleString("en-US")}`,
          }),
        },
        {
          label: t("planDue.then", { defaultValue: "Then" }),
          value: priceWithUsage(pickedPlan, t),
        },
      ];
    case "payment-method-required":
      return planChangeDue(
        changeOnceUnblocked(currentPlan, pickedPlan, subscription.isLegacy),
        currentPlan,
        pickedPlan,
        subscription,
        t,
      );
    case "upgrade": {
      const difference = picked.monthlyPrice - current.monthlyPrice;
      return [
        {
          label: t("planDue.dueToday", { defaultValue: "Due today" }),
          value:
            difference > 0
              ? t("planDue.prorated", {
                  defaultValue: "{{price}} or less, for the days left",
                  price: `$${difference.toLocaleString("en-US")}`,
                })
              : t("planDue.nothing", { defaultValue: "Nothing" }),
        },
        { label: fromPeriodEnd, value: priceWithUsage(pickedPlan, t) },
      ];
    }
    case "downgrade":
    case "scheduled":
      return [
        {
          label: t("planDue.dueToday", { defaultValue: "Due today" }),
          value: t("planDue.nothing", { defaultValue: "Nothing" }),
        },
        { label: fromPeriodEnd, value: priceWithUsage(pickedPlan, t) },
      ];
    case "switch-now":
      return [
        {
          label: t("planDue.dueToday", { defaultValue: "Due today" }),
          value: t("planDue.newInvoice", {
            defaultValue: "A new invoice, starting a fresh period",
          }),
        },
        {
          label: t("planDue.then", { defaultValue: "Then" }),
          value: priceWithUsage(pickedPlan, t),
        },
      ];
    case "keep":
    case "reactivate":
      return [
        {
          label: periodEnd
            ? t("planDue.untilDate", {
                defaultValue: "Until {{date}}",
                date: periodEnd,
              })
            : t("planDue.thisPeriod", { defaultValue: "This period" }),
          value: priceWithUsage(currentPlan, t),
        },
        // What is scheduled now, which the button removes; not the button's result.
        {
          label: periodEnd
            ? t("planDue.scheduledFrom", {
                defaultValue: "Scheduled from {{date}}",
                date: periodEnd,
              })
            : t("planDue.scheduledNextPeriod", {
                defaultValue: "Scheduled for the next period",
              }),
          value: after
            ? t("planDue.planWithPrice", {
                defaultValue: "{{plan}}, {{price}}",
                plan: pricingPlans[after].name,
                price: priceWithUsage(after, t),
              })
            : t("planDue.anotherPlan", { defaultValue: "Another plan" }),
        },
      ];
    case "none":
      return [
        {
          label: t("planDue.price", { defaultValue: "Price" }),
          value: priceWithUsage(currentPlan, t),
        },
        ...(periodEnd && current.monthlyPrice > 0
          ? [{ label: "Renews", value: periodEnd }]
          : []),
      ];
  }
}
