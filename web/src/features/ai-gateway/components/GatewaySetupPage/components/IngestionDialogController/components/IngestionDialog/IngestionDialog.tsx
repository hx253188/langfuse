import { useState } from "react";
import { useGatewayTranslation } from "@/src/features/ai-gateway/hooks/useGatewayTranslation";

import { InlineButton } from "@/src/components/design-system/InlineButton/InlineButton";
import { Dialog } from "@/src/components/design-system/Dialog/Dialog";
import { IngestionSettingsFields } from "@/src/features/ai-gateway/components/GatewaySetupPage/components/IngestionSettingsFields/IngestionSettingsFields";
import { IngestionProjectAccessAlert } from "@/src/features/ai-gateway/components/GatewaySetupPage/components/IngestionDialogController/components/IngestionDialog/components/IngestionProjectAccessAlert";
import { IngestionSpendLimitsAlert } from "@/src/features/ai-gateway/components/GatewaySetupPage/components/IngestionDialogController/components/IngestionDialog/components/IngestionSpendLimitsAlert";
import { GATEWAY_SETUP } from "@/src/features/ai-gateway/components/GatewaySetupPage/constants/gatewaySetup";
import { getInitialIngestionSettings } from "@/src/features/ai-gateway/components/GatewaySetupPage/fns/getInitialIngestionSettings";
import { isIngestionSettingsValid } from "@/src/features/ai-gateway/components/GatewaySetupPage/fns/isIngestionSettingsValid";
import type {
  GatewayConfig,
  GatewayIngestionSettings,
  GatewayProject,
} from "@/src/features/ai-gateway/components/GatewaySetupPage/types/gatewaySetup";

export type IngestionDialogProps = {
  config: GatewayConfig | null;
  /** Whether the organization has spend limits, which apply only while requests are recorded. */
  hasSpendLimits: boolean;
  projects: GatewayProject[];
  isSaving: boolean;
  /** Resolves to whether the settings were saved; the dialog closes only then. */
  onSave: (settings: GatewayIngestionSettings) => Promise<boolean>;
  onSaved: () => void;
};

export function IngestionDialog({
  config,
  hasSpendLimits,
  projects,
  isSaving,
  onSave,
  onSaved,
}: IngestionDialogProps) {
  const { t } = useGatewayTranslation();
  const [settings, setSettings] = useState(() =>
    getInitialIngestionSettings({ config, projects }),
  );

  async function handleSave() {
    if (await onSave(settings)) onSaved();
  }

  return (
    <Dialog
      title={t("gatewayIngestion", { defaultValue: "Gateway ingestion" })}
      size="md"
      actions={[
        {
          label: t("save", { defaultValue: "Save" }),
          onClick: handleSave,
          loading: isSaving,
          disabled: !isIngestionSettingsValid(settings),
        },
      ]}
    >
      <Dialog.Body>
        <p className="text-muted-foreground">
          {t("gatewayIngestionDescription", {
            defaultValue:
              "Choose what Melwatch records for requests sent through the gateway.",
          })}{" "}
          <InlineButton
            text={t("howIngestionModesWork", {
              defaultValue: "How ingestion modes work",
            })}
            href={GATEWAY_SETUP.docsUrl}
          />
        </p>
        <IngestionSettingsFields
          settings={settings}
          projects={projects}
          onChange={setSettings}
        />
        {settings.ingestionMode === "NONE" ? (
          hasSpendLimits && <IngestionSpendLimitsAlert />
        ) : (
          <IngestionProjectAccessAlert ingestionMode={settings.ingestionMode} />
        )}
      </Dialog.Body>
    </Dialog>
  );
}
