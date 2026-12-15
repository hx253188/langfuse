import { useGatewayTranslation } from "@/src/features/ai-gateway/hooks/useGatewayTranslation";

import { Banner } from "@/src/components/design-system/Banner/Banner";

const loadErrorCopy = {
  setup: {
    title: "Gateway setup could not be loaded",
    description: "Retry the request to continue setting up the gateway.",
  },
  providers: {
    title: "Connections could not be loaded",
    description: "Retry to see the gateway connections.",
  },
  connection: {
    title: "Connection could not be loaded",
    description: "Retry to manage model access for this connection.",
  },
  models: {
    title: "Connection models could not be loaded",
    description: "Retry to load the models of this connection.",
  },
} as const;

export type GatewayLoadErrorProps = {
  kind: keyof typeof loadErrorCopy;
  onRetry: () => void;
};

export function GatewayLoadError({ kind, onRetry }: GatewayLoadErrorProps) {
  const { t } = useGatewayTranslation();
  const copy = loadErrorCopy[kind];

  return (
    <Banner
      variant="error"
      title={t(`loadError.${kind}.title`, { defaultValue: copy.title })}
      actions={[
        {
          text: t("retry", { defaultValue: "Retry" }),
          onClick: onRetry,
        },
      ]}
    >
      {t(`loadError.${kind}.description`, { defaultValue: copy.description })}
    </Banner>
  );
}
