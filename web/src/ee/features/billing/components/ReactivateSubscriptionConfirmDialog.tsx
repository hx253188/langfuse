import { useTranslation } from "react-i18next";
import { Dialog } from "@/src/components/design-system/Dialog/Dialog";

type ReactivateSubscriptionConfirmDialogProps = {
  isProcessing: boolean;
  onConfirm: () => void;
};

/** Confirms removing a scheduled cancellation. */
export function ReactivateSubscriptionConfirmDialog({
  isProcessing,
  onConfirm,
}: ReactivateSubscriptionConfirmDialogProps) {
  const { t } = useTranslation("settings");
  return (
    <Dialog
      title={t("reactivateTitle", {
        defaultValue: "Confirm reactivation: keep your subscription",
      })}
      closeLabel={t("cancel", { defaultValue: "Cancel" })}
      actions={[
        {
          label: t("reactivateConfirm", {
            defaultValue: "Confirm reactivation",
          }),
          loading: isProcessing,
          onClick: onConfirm,
        },
      ]}
    >
      <Dialog.Body>
        <p>
          {t("reactivateBody1", {
            defaultValue:
              "Reactivating removes the scheduled cancellation. Your subscription will continue beyond the current billing period and renew until you cancel again.",
          })}
        </p>
        <p>
          {t("reactivateBody2", {
            defaultValue:
              "Your features and usage billing remain unchanged. By confirming, you agree to future renewals and charges.",
          })}
        </p>
      </Dialog.Body>
    </Dialog>
  );
}
