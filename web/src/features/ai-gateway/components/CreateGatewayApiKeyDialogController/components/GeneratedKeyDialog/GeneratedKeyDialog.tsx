import type { ReactNode } from "react";
import { useGatewayTranslation } from "@/src/features/ai-gateway/hooks/useGatewayTranslation";

import { Dialog } from "@/src/components/design-system/Dialog/Dialog";

type GeneratedKeyDialogProps = {
  children: ReactNode;
};

/** The secret key is shown only once, so only Done closes this dialog. */
export function GeneratedKeyDialog({ children }: GeneratedKeyDialogProps) {
  const { t } = useGatewayTranslation();
  return (
    <Dialog
      title={t("gatewayKeyCreated", { defaultValue: "Gateway key created" })}
      size="md"
      closeLabel={t("done", { defaultValue: "Done" })}
      requireExplicitClose
    >
      {children}
    </Dialog>
  );
}
