import { type ComponentProps } from "react";
import { useTranslation } from "react-i18next";

import { InAppAgentPromptComposer } from "@/src/features/in-app-agent/components/InAppAgentPromptComposer";

const getWidgetCreationPrompt = (request: string) =>
  `Create a dashboard widget for this request and add it to the current dashboard:\n\n${request}\n\nChoose an appropriate data view, metrics, dimensions, filters, and chart type. Briefly explain the plan, then create the widget.`;

export function InAppAgentWidgetComposer(
  props: Pick<
    ComponentProps<typeof InAppAgentPromptComposer>,
    "onSubmitted" | "openAssistant" | "submit"
  >,
) {
  const { t } = useTranslation("in-app-agent");
  return (
    <InAppAgentPromptComposer
      {...props}
      label={t("describeTheWidgetYouWant", {
        defaultValue: "Describe the widget you want",
      })}
      placeholder={t("widgetComposerPlaceholder", {
        defaultValue:
          "Ask Halo to create a chart, e.g. p95 latency by model over the last 7 days",
      })}
      submitLabel={t("addWidgetWithHalo", {
        defaultValue: "Add with Langfuse Halo",
      })}
      source="dashboard_widget"
      entryPoint="add-widget-modal"
      buildPrompt={getWidgetCreationPrompt}
    />
  );
}
