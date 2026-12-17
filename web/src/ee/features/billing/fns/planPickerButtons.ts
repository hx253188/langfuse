import type { TFunction } from "i18next";

import { type PlanPickerAction } from "@/src/ee/features/billing/fns/planPickerAction";

export type PlanPickerButtons = {
  /** The button that starts the change; null when the picked plan needs none. */
  primary: {
    label: string;
    /** Set when the change cannot start: the button is disabled and says why on hover. */
    disabledReason: string | null;
  } | null;
  closeLabel: string;
};

const PAYMENT_METHOD_REQUIRED_DEFAULT =
  "Payment method required. Update your billing details first."; // kept as fallback

/** The picker's two buttons for an action. The close button says what closing means when the other one changes the plan. */
export function planPickerButtons(
  action: PlanPickerAction,
  currentPlanName: string,
  pickedPlanName: string,
  t: TFunction<"settings">,
): PlanPickerButtons {
  const keep = t("planPicker.keepPlan", {
    defaultValue: "Keep {{plan}}",
    plan: currentPlanName,
  });
  const starts = (label: string): PlanPickerButtons => ({
    primary: { label, disabledReason: null },
    closeLabel: keep,
  });

  switch (action) {
    case "none":
    case "scheduled":
      return {
        primary: null,
        closeLabel: t("planPicker.close", { defaultValue: "Close" }),
      };
    case "checkout":
      return starts(
        t("planPicker.continueCheckout", {
          defaultValue: "Continue to checkout",
        }),
      );
    case "upgrade":
      return starts(
        t("planPicker.upgradeTo", {
          defaultValue: "Upgrade to {{plan}}",
          plan: pickedPlanName,
        }),
      );
    case "downgrade":
      return starts(
        t("planPicker.downgradeTo", {
          defaultValue: "Downgrade to {{plan}}",
          plan: pickedPlanName,
        }),
      );
    case "switch-now":
      return starts(
        t("planPicker.switchTo", {
          defaultValue: "Switch to {{plan}}",
          plan: pickedPlanName,
        }),
      );
    case "keep":
    case "reactivate":
      return {
        primary: { label: keep, disabledReason: null },
        closeLabel: t("planPicker.close", { defaultValue: "Close" }),
      };
    case "payment-method-required":
      return {
        primary: {
          label: t("planPicker.switchTo", {
            defaultValue: "Switch to {{plan}}",
            plan: pickedPlanName,
          }),
          disabledReason: t("planPicker.paymentMethodRequired", {
            defaultValue: PAYMENT_METHOD_REQUIRED_DEFAULT,
          }),
        },
        closeLabel: "Close",
      };
  }
}
