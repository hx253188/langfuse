import { TopicsTargetObject } from "@langfuse/shared";
import type { TFunction } from "i18next";
import { useTranslation } from "react-i18next";

import { applyFallbackDecisionModel } from "@/src/features/evals/v2/fns/evaluators/applyFallbackDecisionModel";
import { prepareEvaluatorDraft } from "@/src/features/evals/v2/fns/evaluators/prepareEvaluatorDraft";
import { getScoreOutputValidation } from "@/src/features/evals/v2/fns/scoreOutput/getScoreOutputValidation";
import { useEvaluatorSetupSample } from "@/src/features/evals/v2/hooks/useEvaluatorSetupSample";
import {
  useEvaluatorTraceSample,
  type TraceTranscriptUnavailableReason,
} from "@/src/features/evals/v2/hooks/useEvaluatorTraceSample";
import { useFallbackDecisionModel } from "@/src/features/evals/v2/hooks/useFallbackDecisionModel";
import { selectHasValidModel } from "@/src/features/evals/v2/store/evaluatorSetupStore/evaluatorSetupStore";
import { useEvaluatorSetupStore } from "@/src/features/evals/v2/store/evaluatorSetupStore/EvaluatorSetupStoreProvider";

const getTraceTestUnavailableMessages = (
  t: TFunction<"evals">,
): Record<TraceTranscriptUnavailableReason, string> => ({
  no_messages: t("traceUnavailableNoMessages", {
    defaultValue: "This trace has no messages to evaluate.",
  }),
  too_large: t("traceUnavailableTooLarge", {
    defaultValue: "This trace is too large to evaluate.",
  }),
  too_many_observations: t("traceUnavailableTooLarge", {
    defaultValue: "This trace is too large to evaluate.",
  }),
});

export function useEvaluatorTestAvailability(projectId: string) {
  const { t } = useTranslation("evals");
  const traceTestUnavailableMessages = getTraceTestUnavailableMessages(t);
  const sampleObject = useEvaluatorSetupSample(projectId);
  const isTraceTarget = useEvaluatorSetupStore(
    (state) => state.targetObject === TopicsTargetObject,
  );
  const traceSample = useEvaluatorTraceSample(projectId);
  const selectedObservation = useEvaluatorSetupStore(
    (state) => state.selectedObservation,
  );
  const evaluatorType = useEvaluatorSetupStore((state) => state.type);
  const fallbackDecisionModel = useFallbackDecisionModel(
    projectId,
    evaluatorType === "DECISION_MODEL",
  );
  const definitionAvailable = useEvaluatorSetupStore((state) =>
    Boolean(
      prepareEvaluatorDraft(
        applyFallbackDecisionModel(state, fallbackDecisionModel),
      ).definition,
    ),
  );
  const scoreOutputReason = useEvaluatorSetupStore((state) =>
    state.type === "LLM_AS_JUDGE"
      ? getScoreOutputValidation(state.scoreOutput).reason
      : null,
  );
  const modelReason = useEvaluatorSetupStore((state) =>
    state.type === "LLM_AS_JUDGE" && !selectHasValidModel(state)
      ? t("selectModelBeforeTest", {
          defaultValue: "Select a model before running a test.",
        })
      : null,
  );

  if (scoreOutputReason) {
    return scoreOutputReason;
  }
  if (modelReason) {
    return modelReason;
  }
  if (!definitionAvailable) {
    return t("completeEvaluatorBeforeTest", {
      defaultValue: "Complete the evaluator before running a test.",
    });
  }
  if (isTraceTarget) {
    if (!selectedObservation)
      return t("selectSampleTraceFirst", {
        defaultValue: "Select a sample trace first.",
      });
    if (traceSample.unavailableReason) {
      return traceTestUnavailableMessages[traceSample.unavailableReason];
    }
    if (traceSample.error) {
      return t("traceLoadError", {
        defaultValue: "Couldn't load the selected trace: {{error}}",
        error: traceSample.error,
      });
    }
    if (!traceSample.sourceObject)
      return t("loadingSelectedTrace", {
        defaultValue: "Loading the selected trace.",
      });
    return null;
  }
  if (!selectedObservation) {
    return t("selectSampleObservationFirst", {
      defaultValue: "Select a sample observation first.",
    });
  }
  if (!sampleObject) {
    return t("loadingSelectedSample", {
      defaultValue: "Loading the selected sample.",
    });
  }
  return null;
}
