import { type TFunction } from "i18next";
import { useGatewayTranslation } from "@/src/features/ai-gateway/hooks/useGatewayTranslation";

import { Banner } from "@/src/components/design-system/Banner/Banner";
import type { GatewayProvider } from "@/src/features/ai-gateway/types/gatewayProvider";

export function ModelListingDeniedAlert({
  provider,
}: {
  provider: GatewayProvider;
}) {
  const { t } = useGatewayTranslation();
  return (
    <Banner
      variant="warning"
      title={t("modelsCantBeListed", {
        defaultValue: "Models can't be listed",
      })}
    >
      {listingDescription(provider, t)}
    </Banner>
  );
}

function listingDescription(
  provider: GatewayProvider,
  t: TFunction<"ai-gateway">,
) {
  if (provider === "AZURE") {
    return t("modelListingDeniedAzure", {
      defaultValue:
        "Deployments are listed per Foundry project. Check that the connection names the right project; without one, only a default project is listed. The credential may also not be allowed to list deployments. Deployments can still be added as custom models by their deployment name.",
    });
  }
  return (
    <>
      {t("modelListingDeniedGeneric", {
        defaultValue:
          "This key may call models but can't list all of them, so some models may be missing here. ",
      })}
      {listingHint(provider, t)}
    </>
  );
}

function listingHint(provider: GatewayProvider, t: TFunction<"ai-gateway">) {
  if (provider === "BEDROCK") {
    return (
      <>
        {t("modelListingHintBedrockPrefix", {
          defaultValue: "Grant ",
        })}
        <code>bedrock:ListFoundationModels</code>{" "}
        {t("modelListingHintBedrockAnd", { defaultValue: "and " })}
        <code>bedrock:ListInferenceProfiles</code>{" "}
        {t("modelListingHintBedrockSuffix", {
          defaultValue: "to list all models.",
        })}
      </>
    );
  }
  if (provider === "XAI") {
    return (
      <>
        {t("modelListingHintXai", {
          defaultValue:
            "Allow the models endpoint in the key's ACLs in the xAI Console.",
        })}
      </>
    );
  }
  return null;
}
