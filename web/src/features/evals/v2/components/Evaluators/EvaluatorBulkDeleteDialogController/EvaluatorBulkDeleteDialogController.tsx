import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { ConfirmationDialogController } from "@/src/components/design-system/ConfirmationDialogController/ConfirmationDialogController";

export type EvaluatorDeleteSelection =
  | { scope: "selected"; evaluatorIds: string[] }
  | { scope: "allMatching" };

export function EvaluatorBulkDeleteDialogController({
  children,
}: {
  children: (control: {
    openDialog: (
      selection: EvaluatorDeleteSelection,
      onConfirm: (selection: EvaluatorDeleteSelection) => Promise<void>,
    ) => void;
  }) => ReactNode;
}) {
  const { t } = useTranslation("evals");
  return (
    <ConfirmationDialogController<{
      selection: EvaluatorDeleteSelection;
      onConfirm: (selection: EvaluatorDeleteSelection) => Promise<void>;
    }>
      title={({ selection }) =>
        (
          {
            allMatching: t("deleteAllMatchingEvaluators", {
              defaultValue: "Delete all matching evaluators?",
            }),
            selected: t("deleteSelectedEvaluators", {
              defaultValue: "Delete selected evaluators?",
            }),
          } satisfies Record<EvaluatorDeleteSelection["scope"], string>
        )[selection.scope]
      }
      text={t("bulkDeleteDescription", {
        defaultValue:
          "All versions and evaluation rule assignments will be deleted.",
      })}
      confirmLabel={t("deleteEvaluators", {
        defaultValue: "Delete evaluators",
      })}
      variant="destructive"
      onConfirm={({ selection, onConfirm }) => onConfirm(selection)}
    >
      {({ openDialog }) =>
        children({
          openDialog: (selection, onConfirm) =>
            openDialog({ selection, onConfirm }),
        })
      }
    </ConfirmationDialogController>
  );
}
