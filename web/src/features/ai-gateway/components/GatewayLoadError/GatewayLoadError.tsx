import { useGatewayTranslation } from "@/src/features/ai-gateway/hooks/useGatewayTranslation";

import { Banner } from "@/src/components/design-system/Banner/Banner";

const loadErrorKinds = ["setup", "providers", "connection", "models"] as const;

export type GatewayLoadErrorProps = {
  kind: (typeof loadErrorKinds)[number];
  onRetry: () => void;
};

export function GatewayLoadError({ kind, onRetry }: GatewayLoadErrorProps) {
  const { t } = useGatewayTranslation();

  return (
    <Banner
      variant="error"
      title={t(`loadError.${kind}.title`)}
      actions={[
        {
          text: t("retry", { defaultValue: "Retry" }),
          onClick: onRetry,
        },
      ]}
    >
      {t(`loadError.${kind}.description`)}
    </Banner>
  );
}
