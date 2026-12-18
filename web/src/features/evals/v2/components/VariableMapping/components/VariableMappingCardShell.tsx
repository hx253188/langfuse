import { Pencil, TextCursorInput, Trash2, X } from "@langfuse/icons";
import { useTranslation } from "react-i18next";

import { Button } from "@/src/components/ui/button";
import { CollapsibleCard } from "@/src/components/CollapsibleCard/CollapsibleCard";
import {
  VariableMappingCardHeaderContent,
  type VariableDisplay,
} from "./VariableMappingCardHeaderContent";
import { StateKeyNameInput } from "./StateKeyNameInput/StateKeyNameInput";

export type { VariableDisplay };

/** Renaming a state key: the header swaps the name for an input. */
export type VariableRenameControls = {
  isRenaming: boolean;
  onRenamingChange: (renaming: boolean) => void;
  onRename: (next: string) => void;
  validateName: (next: string) => string | null;
};

/** Presentational shell for one editable prompt-variable mapping. */
function VariableMappingCardShell({
  variable,
  variableDisplay,
  mapping,
  isUnmapped,
  warningMessage,
  isExpanded,
  isEditing,
  onExpandedChange,
  onEditingChange,
  onDelete,
  rename,
  children,
}: {
  variable: string;
  variableDisplay?: VariableDisplay;
  mapping?: React.ReactNode;
  isUnmapped: boolean;
  warningMessage?: string | null;
  isExpanded: boolean;
  isEditing: boolean;
  onExpandedChange: (expanded: boolean) => void;
  onEditingChange: (editing: boolean) => void;
  onDelete?: () => void;
  rename?: VariableRenameControls;
  children?: React.ReactNode;
}) {
  const { t } = useTranslation("evals");
  const isRenaming = rename?.isRenaming ?? false;
  const canToggle = !isEditing && !isRenaming;
  const bodyVisible = isExpanded || isEditing;
  const triggerTitle = (() => {
    if (isEditing) {
      return t("finishEditingMapping", {
        defaultValue: "Finish editing before collapsing this mapping",
      });
    }
    if (bodyVisible) {
      return t("collapseMapping", {
        defaultValue: `Collapse {{${variable}}} mapping`,
        variable: `{${variable}}`,
      });
    }
    return t("expandMapping", {
      defaultValue: `Expand {{${variable}}} mapping`,
      variable: `{${variable}}`,
    });
  })();

  return (
    <CollapsibleCard
      open={bodyVisible}
      onOpenChange={onExpandedChange}
      disabled={!canToggle}
      headerInteractive={!isRenaming}
      triggerTitle={triggerTitle}
      header={
        isRenaming && rename ? (
          <StateKeyNameInput
            key={variable}
            value={variable}
            validate={rename.validateName}
            onCommit={rename.onRename}
            onCancel={() => rename.onRenamingChange(false)}
          />
        ) : (
          <VariableMappingCardHeaderContent
            variable={variable}
            variableDisplay={variableDisplay}
            mapping={mapping}
            isUnmapped={isUnmapped}
            warningMessage={warningMessage}
          />
        )
      }
      actions={
        <span className="flex shrink-0 items-center pr-1">
          {rename && !isRenaming ? (
            <Button
              type="button"
              variant="ghost"
              size="icon-xs"
              title={t("renameVariable", {
                defaultValue: `Rename ${variable}`,
                variable,
              })}
              onClick={() => rename.onRenamingChange(true)}
            >
              <TextCursorInput size="sm" color="default" />
            </Button>
          ) : null}
          <Button
            type="button"
            variant="ghost"
            size="icon-xs"
            title={
              isEditing
                ? t("cancelKeepMapping", {
                    defaultValue: "Cancel — keep the current mapping",
                  })
                : t("changeMapping", {
                    defaultValue: "Change the mapping",
                  })
            }
            aria-expanded={isEditing}
            disabled={isRenaming}
            onClick={() => onEditingChange(!isEditing)}
          >
            {isEditing ? (
              <X size="sm" color="default" />
            ) : (
              <Pencil size="sm" color="default" />
            )}
          </Button>
          {onDelete ? (
            <Button
              type="button"
              variant="ghost"
              size="icon-xs"
              className="hover:text-destructive"
              title={
                variableDisplay === "stateKey"
                  ? t("removeFromState", {
                      defaultValue: `Remove ${variable} from the state`,
                      variable,
                    })
                  : t("removeFromPrompt", {
                      defaultValue: `Remove {{${variable}}} from the prompt`,
                      variable: `{${variable}}`,
                    })
              }
              onClick={onDelete}
            >
              <Trash2 size="sm" />
            </Button>
          ) : null}
        </span>
      }
    >
      {children}
    </CollapsibleCard>
  );
}

export { VariableMappingCardShell };
