import { useGatewayTranslation } from "@/src/features/ai-gateway/hooks/useGatewayTranslation";

import { Banner } from "@/src/components/design-system/Banner/Banner";

export type UnpricedModelsBannerProps = {
  unpricedCount: number;
};

/** Warning above the connection's models table when one or more enabled models have no price. */
export function UnpricedModelsBanner({
  unpricedCount,
}: UnpricedModelsBannerProps) {
  const { t } = useGatewayTranslation();
  const title =
    unpricedCount === 1
      ? t("oneUnpricedModel", {
          defaultValue: "1 enabled model has no price",
        })
      : t("nUnpricedModels", {
          defaultValue: "{{modelCount}} enabled models have no price",
          modelCount: unpricedCount,
        });

  return (
    <Banner variant="warning" title={title}>
      {t("unpricedModelsBannerDescription", {
        defaultValue:
          "Set prices on these models to enable cost tracking and budget enforcement. Requests to them are rejected when a budget applies.",
      })}
    </Banner>
  );
}
