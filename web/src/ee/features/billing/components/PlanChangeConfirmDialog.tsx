import { type ReactNode } from "react";
import { useTranslation } from "react-i18next";

import { Dialog } from "@/src/components/design-system/Dialog/Dialog";

type PlanChangeConfirmDialogProps = {
  /** `switch-now` replaces a legacy subscription at once. */
  change: "upgrade" | "downgrade" | "switch-now";
  currentPlanName: string;
  newPlanName: string;
  /** What the change gives up, shown above the terms; a downgrade's lowered limits and lost features. */
  loss?: ReactNode;
  isProcessing: boolean;
  onConfirm: () => void;
};

function ChangeTerms({ change }: Pick<PlanChangeConfirmDialogProps, "change">) {
  const { t } = useTranslation("settings");
  switch (change) {
    case "switch-now":
      return (
        <>
          <p>
            {t("planChangeSwitchNowBody1", {
              defaultValue:
                "We will end your current subscription now and start a new one immediately.",
            })}
          </p>
          <p>
            {t("planChangeSwitchNowBody2", {
              defaultValue:
                "You will receive an invoice today that includes (1) the base fee for the new plan for a fresh billing period starting today and (2) your base-fee and usage to date on the previous subscription.",
            })}
          </p>
          <p>
            {t("planChangeSwitchNowBody3", {
              defaultValue:
                "By confirming, you accept the immediate invoice and plan activation starting now.",
            })}
          </p>
        </>
      );
    case "upgrade":
      return (
        <>
          <p>
            {t("planChangeUpgradeBody1", {
              defaultValue:
                "You will be charged a prorated base fee today for the remainder of this billing period. Features update immediately; usage-based charges continue for the rest of the billing period.",
            })}
          </p>
          <p>
            {t("planChangeUpgradeBody2", {
              defaultValue:
                "Example: if your plan is $199/month and you upgrade halfway through the month to a $499/month plan, the prorated charge is roughly $99.5 + $249.5 (plus taxes). Exact amounts depend on timing and tax.",
            })}
          </p>
          <p>
            {t("planChangeUpgradeBody3", {
              defaultValue:
                "By confirming, you accept the prorated charge and immediate plan change.",
            })}
          </p>
        </>
      );
    case "downgrade":
      return (
        <>
          <p>
            {t("planChangeDowngradeBody1", {
              defaultValue:
                "No charge is made today. You stay on your current plan until the end of this billing period, then we switch you to the new plan. You can switch back anytime.",
            })}
          </p>
          <p>
            {t("planChangeDowngradeBody2", {
              defaultValue:
                "Usage continues to be billed under your current plan until the switch. By confirming, you schedule the change at period end and understand features will adjust at that time.",
            })}
          </p>
        </>
      );
  }
}

/** The terms of a plan change, accepted before it is made. */
export function PlanChangeConfirmDialog({
  change,
  currentPlanName,
  newPlanName,
  loss,
  isProcessing,
  onConfirm,
}: PlanChangeConfirmDialogProps) {
  const { t } = useTranslation("settings");
  return (
    <Dialog
      title={t("planChangeTitle", {
        defaultValue: `Confirm your change: ${currentPlanName} → ${newPlanName}`,
        current: currentPlanName,
        next: newPlanName,
      })}
      closeLabel={t("cancel", { defaultValue: "Cancel" })}
      actions={[
        {
          label: t("confirm", { defaultValue: "Confirm" }),
          loading: isProcessing,
          onClick: onConfirm,
        },
      ]}
    >
      <Dialog.Body>
        {loss}
        <ChangeTerms change={change} />
      </Dialog.Body>
    </Dialog>
  );
}
