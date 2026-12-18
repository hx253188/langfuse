import { useTranslation } from "react-i18next";
import { Dialog } from "@/src/components/design-system/Dialog/Dialog";

type KeepPlanConfirmDialogProps = {
  isProcessing: boolean;
  onConfirm: () => void;
};

/** Confirms removing a scheduled plan switch. */
export function KeepPlanConfirmDialog({
  isProcessing,
  onConfirm,
}: KeepPlanConfirmDialogProps) {
  const { t } = useTranslation("settings");
  return (
    <Dialog
      title={t("keepPlanTitle", {
        defaultValue: "Confirm keeping current plan",
      })}
      closeLabel={t("keepPlanClose", { defaultValue: "Go back" })}
      actions={[
        {
          label: t("keepPlanConfirm", { defaultValue: "Confirm keep plan" }),
          loading: isProcessing,
          onClick: onConfirm,
        },
      ]}
    >
      <Dialog.Body>
        <p>
          {t("keepPlanBody1", {
            defaultValue:
              "You have a scheduled plan change on your current subscription. Keeping your current plan will remove that schedule and you will remain on your existing plan.",
          })}
        </p>
        <p>
          {t("keepPlanBody2", {
            defaultValue:
              "Your features and pricing will stay as-is; usage continues to be billed under your current plan. Do you want to keep your current plan and cancel the scheduled change?",
          })}
        </p>
      </Dialog.Body>
    </Dialog>
  );
}
