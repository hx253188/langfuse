import { useTranslation } from "react-i18next";
import { Tooltip } from "@/src/components/design-system/Tooltip/Tooltip";

type NotRecordedMetricProps = { metric: "cost" | "latency" };

/**
 * A bare `0` or `-` for cost or latency reads as broken instrumentation, so name
 * what is missing instead.
 */
export const NotRecordedMetric = ({ metric }: NotRecordedMetricProps) => {
  const { t } = useTranslation("experiments");
  const explanation =
    metric === "cost"
      ? t("table.notRecordedCostTooltip", {
          defaultValue:
            "No cost was recorded for this run. Cost is derived from the token usage and model pricing its calls reported.",
        })
      : t("table.notRecordedLatencyTooltip", {
          defaultValue:
            "No latency was recorded for this run. Latency is derived from the start and end times its spans reported.",
        });
  return (
    <Tooltip label={explanation}>
      {({ getTriggerProps }) => (
        <span
          {...getTriggerProps()}
          className="text-muted-foreground/70 cursor-default"
        >
          {t("table.notRecorded", { defaultValue: "not recorded" })}
        </span>
      )}
    </Tooltip>
  );
};
