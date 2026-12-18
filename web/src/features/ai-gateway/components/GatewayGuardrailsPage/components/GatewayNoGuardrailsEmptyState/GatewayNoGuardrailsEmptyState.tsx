import { useGatewayTranslation } from "@/src/features/ai-gateway/hooks/useGatewayTranslation";
import { Plus } from "@langfuse/icons";

import { GatewayCatalogEmptyState } from "@/src/features/ai-gateway/components/GatewayCatalogEmptyState/GatewayCatalogEmptyState";
import type { GatewayGuardrailTemplateKind } from "@/src/features/ai-gateway/components/GatewayGuardrailDialogController/GatewayGuardrailDialogController";
import { NoGuardrailsDiagram } from "@/src/features/ai-gateway/components/GatewayGuardrailsPage/components/GatewayNoGuardrailsEmptyState/components/NoGuardrailsDiagram";
import { GUARDRAIL_TEMPLATE_OPTIONS } from "@/src/features/ai-gateway/components/GatewayGuardrailsPage/components/GatewayNoGuardrailsEmptyState/constants/guardrailTemplateOptions";
import { GATEWAY_GUARDRAILS_DOCS_URL } from "@/src/features/ai-gateway/constants/gatewayDocsUrls";

export type GatewayNoGuardrailsEmptyStateProps =
  | {
      mode: "manage";
      onAddGuardrail: () => void;
      onSelectTemplate: (templateKind: GatewayGuardrailTemplateKind) => void;
    }
  | {
      mode: "readOnly";
    };

/** Shown until the organization has a guardrail configured. */
export function GatewayNoGuardrailsEmptyState(
  props: GatewayNoGuardrailsEmptyStateProps,
) {
  const { t } = useGatewayTranslation();
  const options = GUARDRAIL_TEMPLATE_OPTIONS.map((template) => ({
    ...template,
    title: t(`guardrailTemplateOption.${template.id}.title`, {
      defaultValue: template.title,
    }),
    hint: t(`guardrailTemplateOption.${template.id}.hint`, {
      defaultValue: template.hint,
    }),
  }));
  if (props.mode === "readOnly") {
    return (
      <GatewayCatalogEmptyState
        title={t("noGuardrailsYet", { defaultValue: "No guardrails yet" })}
        description={t("noGuardrailsReadOnlyDescription", {
          defaultValue:
            "Ask your organization admin to add a guardrail to check prompts and responses passing through the gateway.",
        })}
        actions={[
          {
            variant: "outline",
            text: t("aboutGuardrails", { defaultValue: "About guardrails" }),
            href: GATEWAY_GUARDRAILS_DOCS_URL,
          },
        ]}
        optionsHeading={t("guardrails", { defaultValue: "Guardrails" })}
        requestNew="guardrail"
        options={options}
      >
        <NoGuardrailsDiagram />
      </GatewayCatalogEmptyState>
    );
  }

  return (
    <GatewayCatalogEmptyState
      title={t("noGuardrailsYet", { defaultValue: "No guardrails yet" })}
      description={t("noGuardrailsDescription", {
        defaultValue:
          "Guardrails check prompts and responses as they pass through the gateway. On a match, they mask the value, block the request or log it.",
      })}
      actions={[
        {
          variant: "outline",
          text: t("setupGuide", { defaultValue: "Setup guide" }),
          href: GATEWAY_GUARDRAILS_DOCS_URL,
        },
        {
          text: t("addGuardrail", { defaultValue: "Add guardrail" }),
          icon: Plus,
          onClick: props.onAddGuardrail,
        },
      ]}
      optionsHeading={t("guardrails", { defaultValue: "Guardrails" })}
      requestNew="guardrail"
      options={options.map((template) => ({
        ...template,
        actionLabel: t("configure", { defaultValue: "Configure" }),
        onSelect: () => props.onSelectTemplate(template.id),
      }))}
    >
      <NoGuardrailsDiagram />
    </GatewayCatalogEmptyState>
  );
}
