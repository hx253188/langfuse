// Langfuse Cloud only

import { useTranslation } from "react-i18next";
import { Banner } from "@/src/components/design-system/Banner/Banner";
import type { UseBillingInformationResult } from "./useBillingInformation";

type BillingScheduleNotificationProps =
  | {
      type: "cancellation";
      planLabel: string;
      cancellation: NonNullable<UseBillingInformationResult["cancellation"]>;
    }
  | {
      type: "scheduled-plan-switch";
      planLabel: string;
      scheduledPlanSwitch: NonNullable<
        UseBillingInformationResult["scheduledPlanSwitch"]
      >;
    };

export const BillingScheduleNotification = (
  props: BillingScheduleNotificationProps,
) => {
  const { t } = useTranslation("settings");
  if (props.type === "cancellation") {
    return (
      <div className="mt-6 mb-4">
        <Banner variant="info">
          {t("billingCancellationNotice", {
            defaultValue:
              "Your organization cancelled the subscription. Features of the {{plan}} plan will be available until {{date}}.",
            plan: props.planLabel,
            date: props.cancellation.formatted,
          })}
        </Banner>
      </div>
    );
  }

  return (
    <div className="mt-6 mb-4">
      <Banner variant="info">
        {t("billingScheduledSwitchNotice", {
          defaultValue:
            "Your organization is scheduled to switch from {{currentPlan}} to {{newPlan}} on {{date}}.",
          currentPlan: props.planLabel,
          newPlan: props.scheduledPlanSwitch.newPlanLabel,
          date: props.scheduledPlanSwitch.formatted,
        })}
        {props.scheduledPlanSwitch.message && (
          <div className="mt-2">{props.scheduledPlanSwitch.message}</div>
        )}
      </Banner>
    </div>
  );
};
