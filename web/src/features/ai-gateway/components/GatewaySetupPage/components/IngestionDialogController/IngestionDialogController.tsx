import { useGatewayTranslation } from "@/src/features/ai-gateway/hooks/useGatewayTranslation";
import type { ReactNode } from "react";

import { DialogController } from "@/src/components/design-system/DialogController/DialogController";
import { IngestionDialog } from "@/src/features/ai-gateway/components/GatewaySetupPage/components/IngestionDialogController/components/IngestionDialog/IngestionDialog";
import { useSaveGatewayIngestion } from "@/src/features/ai-gateway/components/GatewaySetupPage/hooks/useSaveGatewayIngestion";
import type {
  GatewayConfig,
  GatewayIngestionSettings,
  GatewayProject,
} from "@/src/features/ai-gateway/components/GatewaySetupPage/types/gatewaySetup";
import { showSuccessToast } from "@/src/features/notifications/showSuccessToast";

export type IngestionDialogControllerProps = {
  organizationId: string;
  config: GatewayConfig | null;
  hasSpendLimits: boolean;
  projects: GatewayProject[];
  children: (control: { openDialog: () => void }) => ReactNode;
};

export function IngestionDialogController({
  organizationId,
  config,
  hasSpendLimits,
  projects,
  children,
}: IngestionDialogControllerProps) {
  const { t } = useGatewayTranslation();
  const { saveIngestion, isSaving } = useSaveGatewayIngestion(
    organizationId,
    "overview",
  );

  async function handleSave(settings: GatewayIngestionSettings) {
    const isSaved = await saveIngestion(settings);
    if (isSaved) {
      showSuccessToast({
        operation: "aiGateway.updateConfig",
        title: t("ingestionSettingsSaved", {
          defaultValue: "Ingestion settings saved",
        }),
        description: t("ingestionSettingsSavedDescription", {
          defaultValue: "New gateway requests use these settings.",
        }),
      });
    }
    return isSaved;
  }

  return (
    <DialogController
      renderDialog={({ closeDialog }) => (
        <IngestionDialog
          config={config}
          hasSpendLimits={hasSpendLimits}
          projects={projects}
          isSaving={isSaving}
          onSave={handleSave}
          onSaved={closeDialog}
        />
      )}
    >
      {children}
    </DialogController>
  );
}
