import { useTranslation } from "react-i18next";
import { EvalTemplateTypeEnum, type EvalTemplateType } from "@langfuse/shared";

import { EvaluatorGallerySectionHeader } from "@/src/features/evals/v2/components/EvaluatorGallerySectionHeader/EvaluatorGallerySectionHeader";
import { cn } from "@/src/utils/tailwind";

import { EvaluatorMethodTile } from "./components/EvaluatorMethodTile/EvaluatorMethodTile";
import styles from "./EvaluatorGalleryStartRow.module.css";
import { FeatureReleaseStatus } from "@/src/components/design-system/FeatureReleaseStatus/FeatureReleaseStatus";

const EVALUATOR_START_OPTIONS = [
  {
    type: EvalTemplateTypeEnum.LLM_AS_JUDGE,
    title: "LLM-as-a-judge",
    description: "Explains each score, for nuanced inputs.",
  },
  {
    type: EvalTemplateTypeEnum.DECISION_MODEL,
    title: "Decision model",
    isNew: true,
    description: "Fast and cheap for simple questions.",
  },
  {
    type: EvalTemplateTypeEnum.CODE,
    title: "Code",
    description: "Exact rules, no model call.",
  },
] as const;

const START_OPTION_KEYS = {
  [EvalTemplateTypeEnum.LLM_AS_JUDGE]: {
    title: "startLlmAsJudgeTitle",
    description: "startLlmAsJudgeDescription",
  },
  [EvalTemplateTypeEnum.DECISION_MODEL]: {
    title: "startDecisionModelTitle",
    description: "startDecisionModelDescription",
  },
  [EvalTemplateTypeEnum.CODE]: {
    title: "startCodeTitle",
    description: "startCodeDescription",
  },
} as const;

type EvaluatorGalleryStartRowProps = {
  onCreateFromScratch: (type: EvalTemplateType) => void;
};

/** The three blank evaluator types, always visible above the templates. */
export function EvaluatorGalleryStartRow({
  onCreateFromScratch,
}: EvaluatorGalleryStartRowProps) {
  const { t } = useTranslation("evals");
  return (
    <section className="flex flex-col gap-3">
      <EvaluatorGallerySectionHeader
        label={t("startFromScratch", { defaultValue: "Start from scratch" })}
      />
      <div className="grid grid-cols-1 gap-3 @2xl:grid-cols-3">
        {EVALUATOR_START_OPTIONS.map((option) => (
          <StartOptionCard
            key={option.type}
            option={option}
            onCreateFromScratch={onCreateFromScratch}
          />
        ))}
      </div>
    </section>
  );
}

type StartOptionCardProps = {
  option: (typeof EVALUATOR_START_OPTIONS)[number];
  onCreateFromScratch: (type: EvalTemplateType) => void;
};

function StartOptionCard({
  option,
  onCreateFromScratch,
}: StartOptionCardProps) {
  const { t } = useTranslation("evals");
  const keys = START_OPTION_KEYS[option.type];
  const title = t(keys.title, { defaultValue: option.title });
  const description = t(keys.description, {
    defaultValue: option.description,
  });
  const handleCreate = () => onCreateFromScratch(option.type);

  return (
    <button
      type="button"
      onClick={handleCreate}
      className={cn(
        styles.card,
        "bg-popover flex cursor-pointer items-center gap-3 rounded-lg border p-3 text-left",
      )}
    >
      <EvaluatorMethodTile type={option.type} />
      <span className="flex min-w-0 flex-col">
        <span className="flex items-center gap-1.5 text-xs font-bold">
          {title}
          {"isNew" in option ? <EvaluatorNewBadge /> : null}
        </span>
        <span
          className="text-muted-foreground truncate text-xs"
          title={description}
        >
          {description}
        </span>
      </span>
    </button>
  );
}

function EvaluatorNewBadge() {
  return <FeatureReleaseStatus status="new" />;
}
