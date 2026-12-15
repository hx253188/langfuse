import type { ReactNode } from "react";
import { useGatewayTranslation } from "@/src/features/ai-gateway/hooks/useGatewayTranslation";

import { Dialog } from "@/src/components/design-system/Dialog/Dialog";
import { DialogController } from "@/src/components/design-system/DialogController/DialogController";
import { SetupInstructions } from "@/src/features/ai-gateway/components/GatewayApiKeysPage/components/SetupInstructions/SetupInstructions";

type UsageInstructionsDialogControllerProps = {
  organizationId: string;
  children: (control: { openDialog: () => void }) => ReactNode;
};

export function UsageInstructionsDialogController({
  organizationId,
  children,
}: UsageInstructionsDialogControllerProps) {
  const { t } = useGatewayTranslation();
  return (
    <DialogController
      renderDialog={() => (
        <Dialog
          title={t("connectToGateway", {
            defaultValue: "Connect to the AI Gateway",
          })}
          size="md"
          closeLabel={t("close", { defaultValue: "Close" })}
        >
          <Dialog.Body>
            <SetupInstructions
              organizationId={organizationId}
              defaultExpanded
            />
          </Dialog.Body>
        </Dialog>
      )}
    >
      {children}
    </DialogController>
  );
}
