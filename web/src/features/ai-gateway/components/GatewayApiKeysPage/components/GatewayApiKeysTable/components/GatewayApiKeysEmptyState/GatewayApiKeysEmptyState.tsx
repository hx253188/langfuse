import { useGatewayTranslation } from "@/src/features/ai-gateway/hooks/useGatewayTranslation";
import { Bot, Plus, UserRound } from "@langfuse/icons";

import { Button } from "@/src/components/design-system/Button/Button";
import { GatewayPlaceholder } from "@/src/features/ai-gateway/components/GatewayPlaceholder/GatewayPlaceholder";
import { GATEWAY_API_KEYS_DOCS_URL } from "@/src/features/ai-gateway/constants/gatewayDocsUrls";
import { GatewayKeySwitchboard } from "./GatewayKeySwitchboard";

export type GatewayApiKeysEmptyStateProps = {
  onCreateKey: () => void;
};

/** The key type is picked in the create dialog; the cards only explain the two types. */
export function GatewayApiKeysEmptyState({
  onCreateKey,
}: GatewayApiKeysEmptyStateProps) {
  const { t } = useGatewayTranslation();
  return (
    <GatewayPlaceholder.Frame
      title={t("noGatewayKeysYet", { defaultValue: "No gateway keys yet" })}
      description={t("noGatewayKeysYetDescription", {
        defaultValue:
          "Create a gateway key to send requests through the AI Gateway from Claude Code, Codex, or your own code.",
      })}
    >
      <GatewayPlaceholder.Actions>
        <Button
          variant="outline"
          text={t("howGatewayKeysWork", {
            defaultValue: "How gateway keys work",
          })}
          href={GATEWAY_API_KEYS_DOCS_URL}
        />
        <Button
          text={t("createGatewayKey", {
            defaultValue: "Create gateway key",
          })}
          icon={Plus}
          onClick={onCreateKey}
        />
      </GatewayPlaceholder.Actions>
      <GatewayPlaceholder.Diagram>
        <div className="mx-auto aspect-[470/160] w-full max-w-lg">
          <GatewayKeySwitchboard />
        </div>
      </GatewayPlaceholder.Diagram>
      <GatewayPlaceholder.Benefits>
        <GatewayPlaceholder.Benefit
          icon={UserRound}
          title={t("userKey", { defaultValue: "User key" })}
          description={t("userKeyDescription", {
            defaultValue:
              "Tied to one member. Revoked when they leave the organization.",
          })}
        />
        <GatewayPlaceholder.Benefit
          icon={Bot}
          title={t("serviceAccountKey", {
            defaultValue: "Service account key",
          })}
          description={t("serviceAccountKeyDescription", {
            defaultValue:
              "For apps and pipelines. Keeps working when people leave.",
          })}
        />
      </GatewayPlaceholder.Benefits>
    </GatewayPlaceholder.Frame>
  );
}
