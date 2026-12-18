/* eslint-disable no-nested-ternary, @typescript-eslint/no-deprecated -- Legacy UI usage retained during migration to design-system components. */
import React from "react";
import { useTranslation } from "react-i18next";
import { FormItem, FormLabel, FormMessage } from "@/src/components/ui/form";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/src/components/ui/dialog";
import { TemplateSelector } from "@/src/features/evals/components/TemplateSelector";
import {
  EvaluatorForm,
  useEvaluatorFormTemplate,
} from "@/src/features/evals/components/EvaluatorForm";
import { type EvaluatorsStepProps } from "@/src/features/experiments/types/stepProps";
import { StepHeader } from "@/src/features/experiments/components/shared/StepHeader";
import { ExperimentEvaluatorAssignments } from "@/src/features/experiments/components/ExperimentEvaluatorAssignments/ExperimentEvaluatorAssignments";

export const EvaluatorsStep: React.FC<EvaluatorsStepProps> = ({
  projectId,
  datasetId,
  datasetVersion,
  evaluatorAssignmentsRef,
  evaluatorState,
  permissions,
}) => {
  const { t } = useTranslation("experiments");
  const { hasEvalReadAccess, hasEvalWriteAccess } = permissions;
  const legacyEvaluatorState =
    evaluatorState.version === "legacy" ? evaluatorState : undefined;
  const evalTemplate = useEvaluatorFormTemplate({
    evalTemplates: legacyEvaluatorState?.evalTemplates ?? [],
    evalTemplate:
      legacyEvaluatorState?.selectedEvaluatorData?.evaluator.evalTemplate,
    templateId: legacyEvaluatorState?.selectedEvaluatorData?.templateId,
  });
  return (
    <div className="space-y-6">
      <StepHeader
        title={t("form.evaluatorsOptional", {
          defaultValue: "Evaluators (Optional)",
        })}
        description={
          evaluatorState.version === "v2"
            ? t("form.evaluatorsDescriptionV2", {
                defaultValue:
                  "Choose evaluators to score experiment results and review their variable mappings.",
              })
            : t("form.evaluatorsDescriptionLegacy", {
                defaultValue:
                  "Configure evaluators to automatically score experiment results. You can add multiple evaluators to assess different aspects of your LLM outputs.",
              })
        }
      />

      <FormItem className="space-y-3">
        {evaluatorState.version === "legacy" ? (
          <FormLabel>
            {t("form.evaluatorsLabel", { defaultValue: "Evaluators" })}
          </FormLabel>
        ) : null}
        {hasEvalReadAccess && datasetId ? (
          evaluatorState.version === "v2" ? (
            evaluatorState.isLoadingAssignments ? (
              <div className="bg-skeleton h-20 w-full rounded-md" />
            ) : (
              <ExperimentEvaluatorAssignments
                ref={evaluatorAssignmentsRef}
                showSaveButton={false}
                projectId={projectId}
                datasetId={datasetId}
                datasetVersion={datasetVersion}
                evaluatorOptions={evaluatorState.evaluatorOptions}
                initialAssignments={evaluatorState.selectedAssignments}
                search={evaluatorState.search}
                onSearchChange={evaluatorState.onSearchChange}
                onSaveAssignments={evaluatorState.onSaveAssignments}
                disabled={!hasEvalWriteAccess || evaluatorState.isUpdating}
              />
            )
          ) : (
            <TemplateSelector
              projectId={projectId}
              datasetId={datasetId!}
              evalTemplates={evaluatorState.evalTemplates}
              onConfigureTemplate={evaluatorState.handleConfigureEvaluator}
              onSelectEvaluator={evaluatorState.handleSelectEvaluator}
              disabled={!hasEvalWriteAccess}
            />
          )
        ) : (
          <p className="text-muted-foreground text-sm">
            {!hasEvalReadAccess
              ? t("form.noEvaluatorPermission", {
                  defaultValue:
                    "You don't have permission to manage evaluators",
                })
              : t("form.selectDatasetForEvaluators", {
                  defaultValue:
                    "Please select a dataset first to configure evaluators",
                })}
          </p>
        )}
        <FormMessage />
      </FormItem>

      {/* Dialog for configuring evaluators */}
      {evaluatorState.version === "legacy" &&
        evaluatorState.selectedEvaluatorData &&
        evalTemplate && (
          <Dialog
            open={evaluatorState.showEvaluatorForm}
            onOpenChange={(open) => {
              if (!open) {
                evaluatorState.handleCloseEvaluatorForm();
              }
            }}
          >
            <DialogContent className="max-h-[90vh] max-w-(--breakpoint-md) overflow-y-auto">
              <DialogHeader>
                <DialogTitle>
                  {evaluatorState.selectedEvaluatorData.evaluator.id
                    ? t("form.editEvaluator", {
                        defaultValue: "Edit Evaluator",
                      })
                    : t("form.configureEvaluator", {
                        defaultValue: "Configure Evaluator",
                      })}
                </DialogTitle>
              </DialogHeader>
              <EvaluatorForm
                useDialog={true}
                projectId={projectId}
                evalTemplate={evalTemplate}
                existingEvaluator={
                  evaluatorState.selectedEvaluatorData.evaluator
                }
                mode={
                  evaluatorState.selectedEvaluatorData.evaluator.id
                    ? "edit"
                    : "create"
                }
                hideTargetSection={
                  !evaluatorState.selectedEvaluatorData.evaluator.id
                }
                onFormSuccess={evaluatorState.handleEvaluatorSuccess}
                preprocessFormValues={evaluatorState.preprocessFormValues}
              />
            </DialogContent>
          </Dialog>
        )}
    </div>
  );
};
