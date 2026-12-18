import { useTranslation } from "react-i18next";

import { Dialog } from "@/src/components/design-system/Dialog/Dialog";
import { Form } from "@/src/components/design-system/Form/Form";

/** WebhookSecretDialog shows a just-created webhook automation's signing secret, which is never shown again. */
export function WebhookSecretDialog({
  automationName,
  webhookSecret,
}: {
  automationName: string;
  webhookSecret: string;
}) {
  const { t } = useTranslation("monitors");
  return (
    <Dialog
      title={t("automationCreatedTitle", {
        defaultValue: `Automation "${automationName}" was created`,
        name: automationName,
      })}
      closeLabel={t("done", { defaultValue: "Done" })}
    >
      <Dialog.Body separators="both">
        <Form.CopyInputField
          label={t("webhookSecret", { defaultValue: "Webhook secret" })}
          description={[
            {
              type: "text",
              text: t("webhookSecretDescriptionPrefix", {
                defaultValue:
                  "Use this secret to verify webhook signatures. It is included in the ",
              }),
            },
            { type: "code", text: "x-langfuse-signature" },
            { type: "text", text: " header. " },
            {
              type: "strong",
              text: t("webhookSecretNotShownAgain", {
                defaultValue: "This will not be shown again.",
              }),
            },
          ]}
          value={webhookSecret}
          copyLabel={t("copySecret", { defaultValue: "Copy secret" })}
          noCapture
        />
      </Dialog.Body>
    </Dialog>
  );
}
