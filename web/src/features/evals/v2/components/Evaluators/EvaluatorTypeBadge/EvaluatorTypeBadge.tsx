import { useTranslation } from "react-i18next";
import { type EvalTemplateType } from "@langfuse/shared";

import { Badge } from "@/src/components/design-system/Badge/Badge";
import { evaluatorTypeLabel } from "@/src/features/evals/v2/fns/evaluators/evaluatorTypeLabel";

const TYPE_LABEL_KEYS = {
  CODE: "typeCode",
  DECISION_MODEL: "typeDecisionModel",
  LLM_AS_JUDGE: "typeLlmAsJudge",
  FACET: "typeFacet",
} as const;

/** Displays the evaluator execution type with consistent product wording. */
export function EvaluatorTypeBadge({ type }: { type: EvalTemplateType }) {
  const { t } = useTranslation("evals");
  const label = evaluatorTypeLabel(type);
  return (
    <Badge
      color="filled"
      text={t(TYPE_LABEL_KEYS[type], { defaultValue: label })}
    />
  );
}
