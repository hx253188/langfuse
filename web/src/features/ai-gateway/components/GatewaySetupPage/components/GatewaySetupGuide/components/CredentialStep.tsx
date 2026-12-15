import { Plus } from "@langfuse/icons";

import { Button } from "@/src/components/design-system/Button/Button";
import {
  Stepper,
  type RichDescription,
} from "@/src/components/design-system/Stepper/Stepper";
import { GATEWAY_SETUP } from "@/src/features/ai-gateway/components/GatewaySetupPage/constants/gatewaySetup";
import type { getSetupStepStatus } from "@/src/features/ai-gateway/components/GatewaySetupPage/components/GatewaySetupGuide/fns/getSetupStepStatus";
import { useGatewayTranslation } from "@/src/features/ai-gateway/hooks/useGatewayTranslation";
import { providerLabels } from "@/src/features/ai-gateway/constants/providerLabels";
import { formatAvailableGatewayProviderNames } from "@/src/features/ai-gateway/fns/formatAvailableGatewayProviderNames";
import type { GatewayConnection } from "@/src/features/ai-gateway/types/gatewayProvider";

export type CredentialStepProps = {
  status: ReturnType<typeof getSetupStepStatus>;
  firstConnection: Pick<GatewayConnection, "provider"> | undefined;
  onAddCredential: () => void;
};

function credentialStepDescription({
  status,
  firstConnection,
  t,
}: Pick<CredentialStepProps, "status" | "firstConnection"> & {
  t: ReturnType<typeof useGatewayTranslation>["t"];
}): RichDescription {
  if (status === "complete" && firstConnection) {
    return t("connectionAdded", {
      defaultValue: "{{provider}} connection added",
      provider: providerLabels[firstConnection.provider],
    });
  }
  const providerNames = formatAvailableGatewayProviderNames();
  const text = t("credentialStepDescription", {
    defaultValue:
      "Connect {{providerNames}} with an API key. Available models are loaded from the provider.",
    providerNames,
  });
  if (status !== "current") return text;
  return [
    { type: "text", text: `${text} ` },
    {
      type: "link",
      text: t("howProviderConnectionsWork", {
        defaultValue: "How provider connections work",
      }),
      href: GATEWAY_SETUP.docsUrl,
    },
  ];
}

export function CredentialStep({
  status,
  firstConnection,
  onAddCredential,
}: CredentialStepProps) {
  const { t } = useGatewayTranslation();
  return (
    <Stepper
      number={2}
      title={t("addProviderConnection", {
        defaultValue: "Add a provider connection",
      })}
      status={status}
      isCollapsible={false}
      size="md"
      description={credentialStepDescription({ status, firstConnection, t })}
    >
      {status === "current" ? (
        <div className="flex flex-col items-start pt-1">
          <Button
            text={t("addConnection", { defaultValue: "Add connection" })}
            icon={Plus}
            onClick={onAddCredential}
          />
        </div>
      ) : null}
    </Stepper>
  );
}
