import { useTranslation } from "react-i18next";
import {
  Copy,
  ListTree,
  MoreVertical,
  Pencil,
  SquarePercent,
  Trash2,
} from "@langfuse/icons";

import { Button } from "@/src/components/ui/button";
import { DropdownMenu } from "@/src/components/design-system/DropdownMenu/DropdownMenu";
import { usePostHogClientCapture } from "@/src/features/posthog-analytics/usePostHogClientCapture";

export function EvaluatorActionsCell({
  canViewExecutions,
  onViewScores,
  onViewExecutions,
  onClone,
  onEdit,
  onDelete,
}: {
  canViewExecutions: boolean;
  onViewScores: () => void;
  onViewExecutions: () => void;
  onClone: () => void;
  onEdit: () => void;
  onDelete: () => void;
}) {
  const { t } = useTranslation("evals");
  const capture = usePostHogClientCapture();

  const handlePrimaryAction = () => {
    capture("evaluators:overview_action_click", { action: "view_scores" });
    onViewScores();
  };

  return (
    <div className="flex w-full min-w-0 items-center justify-start gap-1">
      <Button
        type="button"
        variant="link"
        size="sm"
        className="text-foreground hover:text-foreground h-auto px-0 py-0"
        onClick={handlePrimaryAction}
      >
        {t("viewScores", { defaultValue: "View scores" })}
        <SquarePercent size="base" __rawClassName="ml-1" />
      </Button>
      <DropdownMenu
        placement="bottom-end"
        items={[
          ...(canViewExecutions
            ? [
                {
                  type: "item" as const,
                  id: "view-executions",
                  title: t("viewExecutions", {
                    defaultValue: "View executions",
                  }),
                  icon: ListTree,
                  onClick: onViewExecutions,
                },
              ]
            : []),
          {
            type: "item",
            id: "edit",
            title: t("edit", { defaultValue: "Edit" }),
            icon: Pencil,
            onClick: onEdit,
          },
          {
            type: "item",
            id: "clone",
            title: t("clone", { defaultValue: "Clone" }),
            icon: Copy,
            onClick: onClone,
          },
          {
            type: "item",
            id: "delete",
            title: t("delete", { defaultValue: "Delete" }),
            icon: Trash2,
            onClick: onDelete,
          },
        ]}
      >
        {({ getTriggerProps }) => (
          <Button
            type="button"
            variant="ghost"
            size="icon-xs"
            aria-label={t("evaluatorActions", {
              defaultValue: "Evaluator actions",
            })}
            className="shrink-0"
            {...getTriggerProps()}
          >
            <span className="sr-only">
              {t("openMenu", { defaultValue: "Open menu" })}
            </span>
            <MoreVertical size="sm" color="default" />
          </Button>
        )}
      </DropdownMenu>
    </div>
  );
}
