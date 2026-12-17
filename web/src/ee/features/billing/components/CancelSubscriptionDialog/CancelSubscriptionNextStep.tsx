import { useTranslation } from "react-i18next";

import {
  type CancellationNextStep,
  cancellationNextStepContent,
  type CancellationReason,
  cancellationReasons,
} from "@/src/ee/features/billing/utils/cancellationReasons";

export function CancelSubscriptionNextStep({
  reason,
  nextStep,
}: {
  reason: CancellationReason;
  nextStep: CancellationNextStep;
}) {
  const { t } = useTranslation("settings");
  const reasonLabel = cancellationReasons.find(
    (option) => option.id === reason,
  )?.label;
  const content = cancellationNextStepContent[nextStep];

  return (
    <div className="bg-muted/50 flex flex-col gap-1 rounded-md border p-3">
      <p className="text-muted-foreground text-xs">
        {t("cancelNextStep.youSaid", {
          defaultValue: "You said: {{reason}}",
          reason: reasonLabel,
        })}
      </p>
      <p className="font-bold">
        {t(`cancelNextStep.${nextStep}.title`, {
          defaultValue: content.title,
        })}
      </p>
      <p className="text-muted-foreground">
        {t(`cancelNextStep.${nextStep}.detail`, {
          defaultValue: content.detail,
        })}
      </p>
    </div>
  );
}
