import { useTranslation } from "react-i18next";
import { useShallow } from "zustand/react/shallow";
import { applyFallbackDecisionModel } from "@/src/features/evals/v2/fns/evaluators/applyFallbackDecisionModel";
import { prepareEvaluatorDraft } from "@/src/features/evals/v2/fns/evaluators/prepareEvaluatorDraft";
import type { JudgeModel } from "@/src/features/evals/v2/judgeModel";
import { getPromptMessagesValidationError } from "@/src/features/evals/v2/fns/promptMessages/hasInvalidSystemPromptMessage";
import { getScoreOutputValidation } from "@/src/features/evals/v2/fns/scoreOutput/getScoreOutputValidation";
import { selectHasValidModel } from "@/src/features/evals/v2/store/evaluatorSetupStore/evaluatorSetupStore";
import { useEvaluatorSetupStore } from "@/src/features/evals/v2/store/evaluatorSetupStore/EvaluatorSetupStoreProvider";
import { ConfirmationDialogController } from "@/src/components/design-system/ConfirmationDialogController/ConfirmationDialogController";
import { EvaluatorSetupFooterView } from "./EvaluatorSetupFooterView";

export function EvaluatorSetupFooter({
  initialSnapshot,
  isEditing,
  isSaving,
  nameAIAssistanceAvailable,
  codeValidation,
  fallbackDecisionModel,
  onClose,
  onSave,
}: {
  initialSnapshot: string;
  isEditing: boolean;
  isSaving: boolean;
  nameAIAssistanceAvailable: boolean;
  codeValidation: { isValid: boolean; isPending: boolean } | null;
  fallbackDecisionModel: JudgeModel | null;
  onClose: () => void;
  onSave: () => void;
}) {
  const { t } = useTranslation("evals");
  const {
    currentSnapshot,
    canSubmit,
    promptMessagesReason,
    scoreOutputReason,
    nameMissing,
    hasValidModel,
  } = useEvaluatorSetupStore(
    useShallow((state) => {
      const draft = applyFallbackDecisionModel(state, fallbackDecisionModel);
      const { definition, mappings } = prepareEvaluatorDraft(draft);
      const hasCompleteMappings =
        state.type !== "LLM_AS_JUDGE" ||
        mappings.every(({ fieldState }) =>
          Boolean(fieldState.selectedColumnId),
        );

      return {
        currentSnapshot: JSON.stringify({
          name: state.name.trim(),
          description: state.description.trim() || null,
          definition: prepareEvaluatorDraft(state).definition,
        }),
        canSubmit: Boolean(definition) && hasCompleteMappings,
        promptMessagesReason:
          state.type === "LLM_AS_JUDGE"
            ? getPromptMessagesValidationError(state.promptMessages)
            : null,
        scoreOutputReason:
          state.type === "LLM_AS_JUDGE"
            ? getScoreOutputValidation(state.scoreOutput).reason
            : null,
        nameMissing: !state.name.trim(),
        hasValidModel:
          state.type === "DECISION_MODEL"
            ? Boolean(draft.selectedModel)
            : selectHasValidModel(state),
      };
    }),
  );
  const hasUnsavedChanges = currentSnapshot !== initialSnapshot;
  const disabledReason = (() => {
    if (nameMissing && !nameAIAssistanceAvailable) {
      return t("addEvaluatorNameBeforeSaving", {
        defaultValue: "Add an evaluator name before saving.",
      });
    }
    if (promptMessagesReason) {
      return promptMessagesReason;
    }
    if (scoreOutputReason) {
      return scoreOutputReason;
    }
    if (
      codeValidation &&
      !codeValidation.isPending &&
      !codeValidation.isValid
    ) {
      return t("fixCodeValidationErrors", {
        defaultValue: "Fix the code validation errors before saving.",
      });
    }
    return null;
  })();
  const saveDisabled =
    !canSubmit ||
    Boolean(
      codeValidation && (codeValidation.isPending || !codeValidation.isValid),
    ) ||
    (nameMissing && !nameAIAssistanceAvailable) ||
    (isEditing && !hasUnsavedChanges) ||
    isSaving;

  const sharedProps = {
    closeLabel: hasUnsavedChanges
      ? t("cancel", { defaultValue: "Cancel" })
      : t("close", { defaultValue: "Close" }),
    saveLabel: isEditing
      ? t("saveChanges", { defaultValue: "Save changes" })
      : t("createEvaluator", { defaultValue: "Create evaluator" }),
    isSaving,
    saveDisabled,
    disabledReason,
    onClose,
    onSave,
  };

  if (isEditing) {
    return <EvaluatorSetupFooterView {...sharedProps} />;
  }

  return (
    <ConfirmationDialogController
      title={t("createWithoutModelTitle", {
        defaultValue: "Create evaluator without a model?",
      })}
      text={t("createWithoutModelText", {
        defaultValue:
          "This evaluator won't be able to run until a model is configured. Do you want to create it anyway?",
      })}
      confirmLabel={t("createAnyway", { defaultValue: "Create anyway" })}
      variant="default"
      loading={isSaving}
      onConfirm={onSave}
    >
      {({ openDialog }) => (
        <EvaluatorSetupFooterView
          {...sharedProps}
          onSave={hasValidModel ? onSave : openDialog}
        />
      )}
    </ConfirmationDialogController>
  );
}
