import React from "react";
import { useTranslation } from "react-i18next";
import { type Prompt } from "@langfuse/shared";
import { Dialog } from "@/src/components/design-system/Dialog/Dialog";
import { DialogController } from "@/src/components/design-system/DialogController/DialogController";
import DiffViewer from "@/src/components/DiffViewer";
import { type NewPromptFormSchemaType } from "./validation";

type ReviewPromptDialogControllerProps = {
  initialPrompt: Prompt;
  isLoading: boolean;
  children: (control: { openDialog: () => void }) => React.ReactNode;
  onConfirm: () => void;
  getNewPromptValues: () => NewPromptFormSchemaType;
};

const formatMessages = (messages: any[], excludeKeys: string[] = []) => {
  return JSON.stringify(
    messages.map((m) =>
      Object.fromEntries(
        Object.entries(m)
          .filter(
            ([k]) =>
              !excludeKeys.includes(k) &&
              (k !== "type" || m.type === "placeholder"),
          )
          .sort(([a], [b]) => a.localeCompare(b)),
      ),
    ),
    null,
    2,
  );
};

export const ReviewPromptDialogController: React.FC<
  ReviewPromptDialogControllerProps
> = (props) => {
  const { initialPrompt, children, getNewPromptValues, onConfirm, isLoading } =
    props;
  const { t } = useTranslation("prompts");

  return (
    <DialogController<NewPromptFormSchemaType>
      renderDialog={({ state }) => {
        const initialPromptContent =
          initialPrompt.type === "text"
            ? (initialPrompt.prompt as string)
            : formatMessages(initialPrompt.prompt as any[]);

        const newPromptContent =
          initialPrompt.type === "text"
            ? (state.textPrompt ?? "")
            : formatMessages(state.chatPrompt ?? [], ["id"]);

        const newConfig = JSON.stringify(JSON.parse(state.config), null, 2);

        return (
          <Dialog
            size="xxl"
            title={t("reviewPromptChanges", {
              defaultValue: "Review Prompt Changes",
            })}
            closeLabel={t("cancel", { defaultValue: "Cancel" })}
            actions={[
              {
                label: state.isActive
                  ? t("saveNewVersionAndPromote", {
                      defaultValue:
                        "Save new version and promote to production",
                    })
                  : t("saveNewVersion", { defaultValue: "Save new version" }),
                loading: isLoading,
                onClick: onConfirm,
                variant: state.isActive ? "destructive" : "default",
              },
            ]}
          >
            <Dialog.Body>
              <p className="font-bold">{initialPrompt.name}</p>
              <div>
                <h3 className="mb-2 text-base font-bold">Content</h3>
                <DiffViewer
                  oldString={initialPromptContent}
                  newString={newPromptContent}
                  oldLabel={`Previous content (v${initialPrompt.version})`}
                  newLabel="New content (draft)"
                />
              </div>
              <div>
                <h3 className="mb-2 text-base font-bold">Config</h3>
                <DiffViewer
                  oldString={JSON.stringify(initialPrompt.config, null, 2)}
                  newString={newConfig ?? "failed"}
                  oldLabel={`Previous config (v${initialPrompt.version})`}
                  newLabel="New config (draft)"
                />
              </div>
            </Dialog.Body>
          </Dialog>
        );
      }}
    >
      {({ openDialog }) =>
        children({
          openDialog: () => openDialog(getNewPromptValues()),
        })
      }
    </DialogController>
  );
};
