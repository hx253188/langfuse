import {
  EvalTargetObject,
  isTraceTranscriptEvalType,
  TopicsTargetObject,
} from "@langfuse/shared";
import { useTranslation } from "react-i18next";

import { FeatureReleaseStatus } from "@/src/components/design-system/FeatureReleaseStatus/FeatureReleaseStatus";
import { Tabs } from "@/src/components/design-system/Tabs/Tabs";
import type { EvaluatorTargetObject } from "@/src/features/evals/v2/store/evaluatorSetupStore/evaluatorSetupStore";
import { useEvaluatorSetupStore } from "@/src/features/evals/v2/store/evaluatorSetupStore/EvaluatorSetupStoreProvider";

export function SampleScopeSwitcher({
  onTargetObjectChange,
}: {
  onTargetObjectChange: (targetObject: EvaluatorTargetObject) => void;
}) {
  const { t } = useTranslation("evals");
  const targetObject = useEvaluatorSetupStore((state) => state.targetObject);
  const traceAvailable = useEvaluatorSetupStore((state) =>
    isTraceTranscriptEvalType(state.type),
  );

  return (
    <div className="flex min-w-0 flex-1 items-baseline gap-3">
      <h2 className="text-base font-bold whitespace-nowrap">
        {t("evaluateHeading", { defaultValue: "Evaluate" })}
      </h2>
      <div className="min-w-0">
        <Tabs
          value={targetObject}
          onValueChange={(value) =>
            onTargetObjectChange(
              value === TopicsTargetObject
                ? TopicsTargetObject
                : EvalTargetObject.EVENT,
            )
          }
        >
          <Tabs.List
            variant="inset"
            size="md"
            aria-label={t("evaluateHeading", { defaultValue: "Evaluate" })}
          >
            <Tabs.Trigger
              value={EvalTargetObject.EVENT}
              label={t("observationsTab", { defaultValue: "Observations" })}
              tooltip={t("observationsTabTooltip", {
                defaultValue:
                  "Evaluate one observation's input, output, and metadata.",
              })}
            />
            {traceAvailable ? (
              <Tabs.Trigger
                value={TopicsTargetObject}
                label={t("tracesTab", { defaultValue: "Traces" })}
                tooltip={t("tracesTabTooltip", {
                  defaultValue:
                    "Evaluate all the messages within a trace as one transcript.",
                })}
                releaseStatus="beta"
              />
            ) : (
              <Tabs.Trigger
                value={TopicsTargetObject}
                disabled
                title={t("comingSoon", { defaultValue: "Coming soon" })}
              >
                {/* The line height of a labelled tab, so both labels share a baseline. */}
                <span className="leading-normal">
                  {t("tracesTab", { defaultValue: "Traces" })}
                </span>
                <FeatureReleaseStatus status="coming-soon" />
              </Tabs.Trigger>
            )}
          </Tabs.List>
        </Tabs>
      </div>
    </div>
  );
}
