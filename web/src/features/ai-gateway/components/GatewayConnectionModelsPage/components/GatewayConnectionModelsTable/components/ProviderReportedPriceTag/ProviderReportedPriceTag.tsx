import { useGatewayTranslation } from "@/src/features/ai-gateway/hooks/useGatewayTranslation";

import { Badge } from "@/src/components/design-system/Badge/Badge";
import { CustomTooltip } from "@/src/components/design-system/CustomTooltip/CustomTooltip";
import { providerLabels } from "@/src/features/ai-gateway/constants/providerLabels";
import type { GatewayProvider } from "@/src/features/ai-gateway/types/gatewayProvider";

export type ProviderReportedPriceTagProps = {
  provider: GatewayProvider;
};

/** Marks models whose provider returns billed USD cost with every inference response. */
export function ProviderReportedPriceTag({
  provider,
}: ProviderReportedPriceTagProps) {
  const { t } = useGatewayTranslation();
  const providerLabel = providerLabels[provider];

  return (
    <CustomTooltip
      content={
        <div className="flex flex-col gap-1 text-xs">
          <p className="font-bold">
            {t("costReportedBy", {
              defaultValue: "Cost reported by {{provider}}",
              provider: providerLabel,
            })}
          </p>
          <p className="text-muted-foreground">
            {t("costReportedByDescription", {
              defaultValue:
                "{{provider}} returns the billed cost with each response. Melwatch tracks spend and enforces budgets from it automatically, so no catalog price is needed.",
              provider: providerLabel,
            })}
          </p>
        </div>
      }
    >
      {({ getTriggerProps }) => (
        <span
          {...getTriggerProps()}
          tabIndex={0}
          className="inline-flex cursor-default"
        >
          <Badge
            color="filled"
            text={t("autoDetected", { defaultValue: "Auto-detected" })}
          />
        </span>
      )}
    </CustomTooltip>
  );
}
