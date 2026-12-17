import { Check } from "@langfuse/icons";
import { useTranslation } from "react-i18next";

import { PlanLossSummary } from "@/src/ee/features/billing/components/PlanLossSummary";

import { useCancellationSummary } from "./useCancellationSummary";

export function CancelSubscriptionConfirmStep() {
  const { t } = useTranslation("settings");
  const { planLabel, periodEnd, loss } = useCancellationSummary();
  const day =
    periodEnd ??
    t("cancelConfirm.dayFallback", {
      defaultValue: "the end of the billing period",
    });

  return (
    <>
      <p>
        {t("cancelConfirm.runsUntil", {
          defaultValue:
            "{{plan}} runs until {{day}}. After that this organization moves to the free Hobby plan.",
          plan: planLabel,
          day,
        })}
      </p>

      {loss ? (
        <PlanLossSummary
          lost={loss.lost}
          limits={loss.limits}
          markers={loss.markers}
          targetLabel="Hobby"
        />
      ) : null}

      <p className="flex items-start gap-2">
        <Check size="base" __rawClassName="mt-0.5 shrink-0" aria-hidden />
        {t("cancelConfirm.keepAccess", {
          defaultValue:
            "You keep projects, traces, prompts, datasets, API keys and every member's access.",
        })}
      </p>

      <p className="text-muted-foreground text-xs">
        {t("cancelConfirm.billedUntil", {
          defaultValue:
            "Usage until {{day}} is still billed under {{plan}}. You can reactivate any time before that date.",
          day,
          plan: planLabel,
        })}
      </p>
    </>
  );
}
