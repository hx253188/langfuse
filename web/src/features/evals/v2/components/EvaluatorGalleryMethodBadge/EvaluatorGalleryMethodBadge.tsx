import { useTranslation } from "react-i18next";
import { type EvalTemplateType } from "@langfuse/shared";

import { EVALUATOR_METHOD_PRESENTATION } from "@/src/features/evals/v2/fns/templateGallery/evaluatorMethodPresentation";

const METHOD_LABEL_KEYS = {
  CODE: "typeCode",
  DECISION_MODEL: "typeDecisionModel",
  LLM_AS_JUDGE: "typeLlmAsJudgeHyphen",
  FACET: "typeFacet",
} as const;

type EvaluatorGalleryMethodBadgeProps = {
  type: EvalTemplateType;
};

/** Grey type icon with the type's name. */
export function EvaluatorGalleryMethodBadge({
  type,
}: EvaluatorGalleryMethodBadgeProps) {
  const { t } = useTranslation("evals");
  const { Icon, label } = EVALUATOR_METHOD_PRESENTATION[type];

  return (
    <span className="text-muted-foreground inline-flex shrink-0 items-center gap-1.5 text-xs whitespace-nowrap">
      <Icon size="sm" aria-hidden="true" />
      {t(METHOD_LABEL_KEYS[type], { defaultValue: label })}
    </span>
  );
}
