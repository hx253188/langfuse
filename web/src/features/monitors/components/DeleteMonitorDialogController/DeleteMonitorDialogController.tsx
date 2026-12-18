import type { ComponentProps } from "react";
import { useTranslation } from "react-i18next";
import { ConfirmationDialogController } from "@/src/components/design-system/ConfirmationDialogController/ConfirmationDialogController";

export function DeleteMonitorDialogController({
  children,
  monitorName,
  deleting,
  onDelete,
}: {
  children: ComponentProps<typeof ConfirmationDialogController>["children"];
  monitorName: string;
  deleting: boolean;
  onDelete: () => Promise<void>;
}) {
  const { t } = useTranslation("monitors");
  return (
    <ConfirmationDialogController
      title={t("deleteAlert", { defaultValue: "Delete alert" })}
      text={t("deleteAlertText", {
        defaultValue: `This permanently deletes "${monitorName}". This action cannot be undone.`,
        name: monitorName,
      })}
      confirmLabel={t("deleteAlert", { defaultValue: "Delete alert" })}
      variant="destructive"
      loading={deleting}
      onConfirm={onDelete}
    >
      {children}
    </ConfirmationDialogController>
  );
}
