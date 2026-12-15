import { useGatewayTranslation } from "@/src/features/ai-gateway/hooks/useGatewayTranslation";
import {
  CircleDollarSign,
  Code,
  Gauge,
  KeyRound,
  ShieldAlert,
  ShieldCheck,
  TextAlignStart,
  Users,
} from "@langfuse/icons";

import { Button } from "@/src/components/design-system/Button/Button";
import { GatewayTrafficDiagram } from "@/src/features/ai-gateway/components/GatewayPlaceholder/GatewayTrafficDiagram";
import { GatewayPlaceholder } from "@/src/features/ai-gateway/components/GatewayPlaceholder/GatewayPlaceholder";

export type GatewayAnalyticsNoKeysEmptyStateProps = {
  gatewayKeysHref: string;
  docsHref: string;
};

/** Overview before any gateway key exists: what to do next and what the gateway adds. */
export function GatewayAnalyticsNoKeysEmptyState({
  gatewayKeysHref,
  docsHref,
}: GatewayAnalyticsNoKeysEmptyStateProps) {
  const { t } = useGatewayTranslation();
  return (
    <GatewayPlaceholder.Frame
      title={t("sendFirstRequest", { defaultValue: "Send your first request" })}
      description={t("sendFirstRequestDescription", {
        defaultValue:
          "Cost and usage show up here once requests go through the AI Gateway. Add a gateway key, then point your LLM client at the gateway.",
      })}
    >
      <GatewayPlaceholder.Actions>
        <Button
          variant="outline"
          text={t("readTheDocs", { defaultValue: "Read the docs" })}
          href={docsHref}
        />
        <Button
          text={t("addGatewayKey", { defaultValue: "Add gateway key" })}
          icon={KeyRound}
          href={gatewayKeysHref}
        />
      </GatewayPlaceholder.Actions>
      <GatewayTrafficDiagram />
      <GatewayPlaceholder.Benefits>
        <GatewayPlaceholder.Benefit
          icon={KeyRound}
          title={t("benefitOneKeyTitle", {
            defaultValue: "One key for every provider",
          })}
          description={t("benefitOneKeyDescription", {
            defaultValue:
              "Use one key for Anthropic, OpenAI, Google, Bedrock, Azure and more.",
          })}
        />
        <GatewayPlaceholder.Benefit
          icon={CircleDollarSign}
          title={t("benefitSpendTitle", { defaultValue: "Spend tracking" })}
          description={t("benefitSpendDescription", {
            defaultValue: "Track spend by person, team, and key.",
          })}
        />
        <GatewayPlaceholder.Benefit
          icon={ShieldCheck}
          title={t("benefitModelAccessTitle", {
            defaultValue: "Model access",
          })}
          description={t("benefitModelAccessDescription", {
            defaultValue:
              "Approve models for the whole company, then narrow access by group, user, or key.",
          })}
        />
        <GatewayPlaceholder.Benefit
          icon={TextAlignStart}
          title={t("benefitFullTracesTitle", { defaultValue: "Full traces" })}
          description={t("benefitFullTracesDescription", {
            defaultValue: "Record full traces, not just token counts.",
          })}
        />
        <GatewayPlaceholder.Benefit
          icon={Gauge}
          title={t("budgets", { defaultValue: "Budgets" })}
          description={t("benefitBudgetsDescription", {
            defaultValue:
              "Cap spend per key, user, group, or organization, with warnings before the limit.",
          })}
        />
        <GatewayPlaceholder.Benefit
          icon={ShieldAlert}
          title={t("guardrails", { defaultValue: "Guardrails" })}
          description={t("benefitGuardrailsDescription", {
            defaultValue:
              "Block, redact, or log PII and secrets in requests and responses.",
          })}
        />
        <GatewayPlaceholder.Benefit
          icon={Users}
          title={t("benefitGroupPoliciesTitle", {
            defaultValue: "Group policies",
          })}
          description={t("benefitGroupPoliciesDescription", {
            defaultValue:
              "Assign budgets, guardrails, and model access to groups, synced from your identity provider with SCIM.",
          })}
        />
        <GatewayPlaceholder.Benefit
          icon={Code}
          title={t("benefitMoreEndpointsTitle", {
            defaultValue: "More endpoints",
          })}
          description={t("benefitMoreEndpointsDescription", {
            defaultValue:
              "Embeddings and decision-model APIs, plus a custom base URL for your own proxy.",
          })}
        />
      </GatewayPlaceholder.Benefits>
    </GatewayPlaceholder.Frame>
  );
}
