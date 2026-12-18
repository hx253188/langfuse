import { useId } from "react";
import { useGatewayTranslation } from "@/src/features/ai-gateway/hooks/useGatewayTranslation";

import { InlineButton } from "@/src/components/design-system/InlineButton/InlineButton";
import { GatewayFanOutDiagram } from "@/src/features/ai-gateway/components/GatewayFanOutDiagram/GatewayFanOutDiagram";
import diagramStyles from "@/src/features/ai-gateway/components/GatewayFanOutDiagram/gatewayFanOutDiagram.module.css";
import { GATEWAY_SETUP } from "@/src/features/ai-gateway/components/GatewaySetupPage/constants/gatewaySetup";
import { providerLabels } from "@/src/features/ai-gateway/constants/providerLabels";
import type { GatewayProvider } from "@/src/features/ai-gateway/types/gatewayProvider";
import { cn } from "@/src/utils/tailwind";

export type GatewaySetupHeroProps = {
  providers: ReadonlyArray<{ provider: GatewayProvider; isConnected: boolean }>;
};

/** Overview banner while the gateway is not set up. */
export function GatewaySetupHero({ providers }: GatewaySetupHeroProps) {
  const { t } = useGatewayTranslation();
  const titleId = useId();
  const connectedLabels = providers
    .filter(({ isConnected }) => isConnected)
    .map(({ provider }) => providerLabels[provider]);

  return (
    <section
      aria-labelledby={titleId}
      className={cn("overflow-hidden", diagramStyles.panel)}
    >
      <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-12 px-6 py-8">
        <div className="flex max-w-lg min-w-0 flex-1 basis-96 flex-col gap-4">
          <h2 id={titleId} className="text-3xl font-bold tracking-tight">
            {t("setupHeroTitle", {
              defaultValue: "Set up Melwatch AI Gateway",
            })}
          </h2>
          <p className="text-foreground-secondary text-base">
            {t("setupHeroDescription", {
              defaultValue:
                "Route Claude Code, Codex, OpenCode, and your own apps through Melwatch. Each call becomes a full trace, along with who made it and what it cost.",
            })}
          </p>
          <div className="text-sm">
            <InlineButton
              text={t("howToSetUpGateway", {
                defaultValue: "How to set up the gateway",
              })}
              href={GATEWAY_SETUP.docsUrl}
            />
          </div>
          <p className="sr-only">
            {connectedLabels.length > 0
              ? t("connectedProviders", {
                  defaultValue: "Connected providers: {{providers}}.",
                  providers: connectedLabels.join(", "),
                })
              : t("noProviderConnected", {
                  defaultValue: "No provider connected yet.",
                })}
          </p>
        </div>
        <div className="w-full max-w-md basis-md">
          <GatewayFanOutDiagram sources={[]} />
        </div>
      </div>
    </section>
  );
}
