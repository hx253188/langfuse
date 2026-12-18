import Link from "next/link";
import { useGatewayTranslation } from "@/src/features/ai-gateway/hooks/useGatewayTranslation";
import { Box, KeyRound, Plus } from "@langfuse/icons";

import { Button } from "@/src/components/design-system/Button/Button";
import { GatewayTrafficDiagram } from "@/src/features/ai-gateway/components/GatewayPlaceholder/GatewayTrafficDiagram";
import { GatewayPlaceholder } from "@/src/features/ai-gateway/components/GatewayPlaceholder/GatewayPlaceholder";

export type GatewayCreateFirstKeyPlaceholderProps = {
  organizationName: string | undefined;
  onCreateKey: () => void;
  usageInstructionsHref: string;
  modelsHref: string;
};

/** Shown to members of a set-up gateway until they create their first key. */
export function GatewayCreateFirstKeyPlaceholder({
  organizationName,
  onCreateKey,
  usageInstructionsHref,
  modelsHref,
}: GatewayCreateFirstKeyPlaceholderProps) {
  const { t } = useGatewayTranslation();
  return (
    <GatewayPlaceholder.Frame
      title={t("createYourGatewayKey", {
        defaultValue: "Create your gateway key",
      })}
      description={
        <>
          {t("createYourGatewayKeyDescriptionPrefix", {
            defaultValue: "Your admin set up the AI Gateway for ",
          })}
          <span className="ph-no-capture">
            {organizationName ??
              t("yourOrganization", { defaultValue: "your organization" })}
          </span>
          {t("createYourGatewayKeyDescriptionSuffix", {
            defaultValue:
              ". Create a personal key to send requests from Claude Code, Codex, or your own code.",
          })}
        </>
      }
    >
      <GatewayPlaceholder.Actions>
        <Button
          variant="outline"
          text={t("usageInstructions", { defaultValue: "Usage instructions" })}
          href={usageInstructionsHref}
        />
        <Button
          text={t("createMyKey", { defaultValue: "Create my key" })}
          icon={Plus}
          onClick={onCreateKey}
        />
      </GatewayPlaceholder.Actions>
      <GatewayTrafficDiagram />
      <GatewayPlaceholder.Benefits>
        <GatewayPlaceholder.Benefit
          icon={KeyRound}
          title={t("createYourOwnKeys", {
            defaultValue: "Create your own keys",
          })}
          description={t("createYourOwnKeysDescription", {
            defaultValue: "Mint a new key whenever you need one.",
          })}
        />
        <GatewayPlaceholder.Benefit
          icon={Box}
          title={t("oneKeyAnthropicOpenAi", {
            defaultValue: "One key for Anthropic and OpenAI models",
          })}
          description={
            <>
              {t("sameKeyAcrossProviders", {
                defaultValue: "Use the same key across providers. ",
              })}
              <Link href={modelsHref} className="underline">
                {t("seeAvailableModels", {
                  defaultValue: "See available models",
                })}
              </Link>
            </>
          }
        />
      </GatewayPlaceholder.Benefits>
    </GatewayPlaceholder.Frame>
  );
}
