import { TopicsTargetObject } from "@langfuse/shared";
import { useTranslation } from "react-i18next";

import type { AbsoluteTimeRange } from "@/src/utils/date-range-utils";
import { compactNumberFormatter } from "@/src/utils/numbers";
import {
  SampleObservationSelectorBase,
  type SampleObservation,
} from "@/src/features/evals/v2/components/Evaluators/Testing/components/SampleObservationSelectorBase/SampleObservationSelectorBase";
import { resolveSelection } from "@/src/features/evals/v2/components/Evaluators/Testing/components/EvaluatorSampleObservationSelector/EvaluatorSampleObservationSelector";
import { TRACE_TRANSCRIPT_SAMPLE_FIELD_REGISTRY } from "@/src/features/evals/v2/constants/evaluatorSearchRegistry";
import { TRACE_FILTER_TOOLTIP } from "@/src/features/evals/v2/constants/ruleScopeCopy";
import { useEvaluatorSetupStore } from "@/src/features/evals/v2/store/evaluatorSetupStore/EvaluatorSetupStoreProvider";

const NO_LEADING_COLUMNS: Parameters<
  typeof SampleObservationSelectorBase
>[0]["leadingColumns"] = [];

const preserveObservedOptions: Parameters<
  typeof SampleObservationSelectorBase
>[0]["mapObservedOptions"] = (observed) => observed;

/** Trace-scope sample: rule filters and one matching trace at a time. */
export function TraceSampleSelectorContainer({
  projectId,
  timeRange,
  onOpenTrace,
}: {
  projectId: string;
  timeRange: AbsoluteTimeRange | null;
  onOpenTrace: (observation: SampleObservation) => void;
}) {
  const { t } = useTranslation("evals");
  const selectedObservationId = useEvaluatorSetupStore(
    (state) => state.selectedObservation?.id ?? null,
  );
  const filterState = useEvaluatorSetupStore(
    (state) => state.traceSampleFilter,
  );
  const actions = useEvaluatorSetupStore((state) => state.actions);

  return (
    <SampleObservationSelectorBase
      projectId={projectId}
      timeRange={timeRange}
      filterState={filterState}
      onFilterStateChange={actions.setTraceSampleFilter}
      previewFilters={filterState}
      tableName="evaluator-sample-traces"
      registry={TRACE_TRANSCRIPT_SAMPLE_FIELD_REGISTRY}
      selectedObservationId={selectedObservationId}
      onSelect={actions.setSelectedObservation}
      onOpenTrace={onOpenTrace}
      leadingColumns={NO_LEADING_COLUMNS}
      resolveSelection={resolveSelection}
      getRowClassName={undefined}
      filterDescription={t("traceFilterDescription", {
        defaultValue:
          "A trace matches if at least one of its observations matches all filters. The rule you save uses these filters.",
      })}
      filterTooltip={TRACE_FILTER_TOOLTIP}
      matchingDescription=""
      matchingTooltip=""
      filterTitle={t("traceFilterTitle", { defaultValue: "Filter traces" })}
      formatCount={(count) => {
        const formatted = compactNumberFormatter(count);
        return count === 1
          ? t("traceMatchSingular", {
              defaultValue: `${formatted} match`,
              count: formatted,
            })
          : t("traceMatchPlural", {
              defaultValue: `${formatted} matches`,
              count: formatted,
            });
      }}
      mapObservedOptions={preserveObservedOptions}
      samplePresentation="detail"
      targetObject={TopicsTargetObject}
    />
  );
}
