import { useGatewayTranslation } from "@/src/features/ai-gateway/hooks/useGatewayTranslation";

import { Banner } from "@/src/components/design-system/Banner/Banner";
import { describeUnpricedUsage } from "@/src/features/ai-gateway/components/GatewayAnalyticsPage/fns/describeUnpricedUsage";
import type { GatewayUnpricedUsage } from "@/src/features/ai-gateway/components/GatewayAnalyticsPage/fns/summarizeUnpricedUsage";
import { modelsSettingsHref } from "@/src/features/models/modelOwner";

export type GatewayUnpricedUsageAlertProps = {
  organizationId: string;
  /** Only for viewers who can add organization model definitions. */
  canAddModelPrices: boolean;
  usage: GatewayUnpricedUsage;
};

export function GatewayUnpricedUsageAlert({
  organizationId,
  canAddModelPrices,
  usage,
}: GatewayUnpricedUsageAlertProps) {
  const { t } = useGatewayTranslation();
  return (
    <Banner
      variant="warning"
      title={t("costExcludesUnpriced", {
        defaultValue: "Cost excludes unpriced usage",
      })}
      actions={
        canAddModelPrices
          ? [
              {
                text: t("addModelPrices", {
                  defaultValue: "Add model prices",
                }),
                href: modelsSettingsHref({
                  scope: "organization",
                  organizationId,
                }),
              },
            ]
          : undefined
      }
    >
      {t("unpricedUsageDetail", {
        defaultValue:
          "{{summary}} used models without a price ({{models}}), so the cost widgets count them as $0.",
        summary: describeUnpricedUsage(usage),
        models: usage.models.join(", "),
      })}
    </Banner>
  );
}
