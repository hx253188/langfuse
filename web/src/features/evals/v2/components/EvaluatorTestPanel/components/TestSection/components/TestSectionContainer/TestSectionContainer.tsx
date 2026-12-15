import { useTranslation } from "react-i18next";

import { TestResultPanelView } from "@/src/features/evals/v2/components/Evaluators/Testing/components/TestResultPanelView/TestResultPanelView";
import { TestSection } from "@/src/features/evals/v2/components/EvaluatorTestPanel/components/TestSection/TestSection";
import { TestRerunAction } from "@/src/features/evals/v2/components/EvaluatorTestPanel/components/TestSection/components/TestRerunAction/TestRerunAction";
import { TestResultActions } from "@/src/features/evals/v2/components/EvaluatorTestPanel/components/TestSection/components/TestResultActions/TestResultActions";
import { TestRunCard } from "@/src/features/evals/v2/components/EvaluatorTestPanel/components/TestSection/components/TestRunCard/TestRunCard";
import { toTestResultPanelState } from "@/src/features/evals/v2/fns/evaluatorTesting/toTestResultPanelState";
import { useSampleTracePeekNavigation } from "@/src/features/evals/v2/hooks/useSampleTracePeekNavigation";
import { useEvaluatorSetupStore } from "@/src/features/evals/v2/store/evaluatorSetupStore/EvaluatorSetupStoreProvider";

export function TestSectionContainer({
  projectId,
  testResult,
  testPending,
  onRunTest,
}: {
  projectId: string;
  testResult: unknown;
  testPending: boolean;
  onRunTest: () => void;
}) {
  const { t } = useTranslation("evals");
  const type = useEvaluatorSetupStore((state) => state.type);
  const resultTitle = (() => {
    if (type === "CODE") {
      return t("resultTitleCodeOutput", { defaultValue: "Code Output" });
    }
    if (type === "DECISION_MODEL") {
      return t("resultTitleDecisionModelOutput", {
        defaultValue: "Decision Model Output",
      });
    }
    return t("resultTitleLlmOutput", { defaultValue: "LLM Output" });
  })();
  const rawResultOpen = useEvaluatorSetupStore((state) => state.rawResultOpen);
  const setRawResultOpen = useEvaluatorSetupStore(
    (state) => state.actions.setRawResultOpen,
  );
  const { openPeek } = useSampleTracePeekNavigation(projectId);
  const executionTraceId =
    testResult &&
    typeof testResult === "object" &&
    "executionTraceId" in testResult &&
    typeof testResult.executionTraceId === "string"
      ? testResult.executionTraceId
      : null;
  const durationMs = readNumber(testResult, "durationMs");
  const estimatedCostUsd = readNumber(testResult, "estimatedCostUsd");

  return (
    <TestSection
      content={
        testResult === null && !testPending ? (
          <TestRunCard projectId={projectId} onRunTest={onRunTest} />
        ) : (
          <TestResultPanelView
            title={resultTitle}
            result={toTestResultPanelState({
              type,
              isPending: testPending,
              result: testResult,
            })}
            durationMs={durationMs}
            estimatedCostUsd={estimatedCostUsd}
            rawOutput={testResult}
            rawOpen={rawResultOpen}
            onRawOpenChange={setRawResultOpen}
            traceActions={
              executionTraceId ? (
                <TestResultActions
                  executionTraceId={executionTraceId}
                  onOpenExecutionTrace={openPeek}
                />
              ) : undefined
            }
            rerunAction={
              <TestRerunAction
                projectId={projectId}
                isPending={testPending}
                onRerun={onRunTest}
              />
            }
          />
        )
      }
    />
  );
}

function readNumber(value: unknown, key: string) {
  if (!value || typeof value !== "object" || !(key in value)) return null;
  const metric = (value as Record<string, unknown>)[key];
  return typeof metric === "number" ? metric : null;
}
