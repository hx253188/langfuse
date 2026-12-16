import { useStore } from "zustand";
import { useTranslation } from "react-i18next";
import { Save } from "@langfuse/icons";
import { Banner } from "@/src/components/design-system/Banner/Banner";
import { Dialog } from "@/src/components/design-system/Dialog/Dialog";
import { Label } from "@/src/components/ui/label";
import { Textarea } from "@/src/components/ui/textarea";
import { type SkillEditorStore } from "@/src/features/skills/components/skillEditorStore";
import { SkillDraftChanges } from "./SkillDraftChanges";

export function CreateSkillVersionDialog({
  projectId,
  store,
  name,
  isFirstVersion,
  isSaving,
  disabled,
  onConfirm,
}: {
  projectId: string;
  store: SkillEditorStore;
  name: string;
  isFirstVersion: boolean;
  isSaving: boolean;
  disabled: boolean;
  onConfirm: () => Promise<void>;
}) {
  const { t } = useTranslation("nav");
  const originalName = useStore(store, (state) =>
    state.baseVersion === null ? null : state.name,
  );
  const commitMessage = useStore(store, (state) => state.commitMessage);
  const setCommitMessage = useStore(
    store,
    (state) => state.actions.setCommitMessage,
  );

  return (
    <Dialog
      title={
        isFirstVersion
          ? t("Create skill", { defaultValue: "Create skill" })
          : t("Create new version", { defaultValue: "Create new version" })
      }
      size="xxl"
      actions={[
        {
          label: isFirstVersion
            ? t("Create skill", { defaultValue: "Create skill" })
            : t("Create version", { defaultValue: "Create version" }),
          icon: Save,
          loading: isSaving,
          disabled,
          onClick: onConfirm,
        },
      ]}
    >
      <Dialog.Body>
        <div className="ph-no-capture flex min-h-0 flex-1 flex-col gap-4">
          <div className="flex shrink-0 flex-col gap-4">
            <p className="text-muted-foreground">
              {isFirstVersion ? (
                <>
                  {t("createSkillAsNewPrefix", {
                    defaultValue: "Create",
                  })}{" "}
                  <strong>{name}</strong>{" "}
                  {t("createSkillAsNewSuffix", {
                    defaultValue: "as a new skill using the current files.",
                  })}
                </>
              ) : (
                <>
                  {t("commitDraftPrefix", {
                    defaultValue: "Commit the current draft of",
                  })}{" "}
                  <strong>{name}</strong>{" "}
                  {t("commitDraftSuffix", {
                    defaultValue: "as an immutable version.",
                  })}
                </>
              )}
            </p>
            {isFirstVersion && originalName ? (
              <Banner
                variant="warning"
                title={t("You are duplicating this skill", {
                  defaultValue: "You are duplicating this skill",
                })}
              >
                {t("duplicatingSkillDescriptionPrefix", {
                  defaultValue: "This creates",
                })}{" "}
                <strong>{name}</strong>{" "}
                {t("duplicatingSkillDescriptionMiddle", {
                  defaultValue: "as a separate skill, starting at version 1.",
                })}{" "}
                <strong>{originalName}</strong>{" "}
                {t("duplicatingSkillDescriptionSuffix", {
                  defaultValue: "stays unchanged.",
                })}
              </Banner>
            ) : null}
            <div className="grid gap-2">
              <Label htmlFor="skill-version-note">
                {t("Version note", { defaultValue: "Version note" })}
              </Label>
              <p className="text-muted-foreground text-sm">
                {t("versionNoteHint", {
                  defaultValue:
                    "Describe the changes in this version to make the history easier to understand.",
                })}
              </p>
              <Textarea
                id="skill-version-note"
                value={commitMessage}
                onChange={(event) => setCommitMessage(event.target.value)}
                placeholder={t("Add version note…", {
                  defaultValue: "Add version note…",
                })}
                rows={3}
                autoFocus
              />
            </div>
          </div>
          <h3 className="shrink-0 text-sm font-bold">
            {t("File changes", { defaultValue: "File changes" })}
          </h3>
          <SkillDraftChanges
            projectId={projectId}
            store={store}
            isFirstVersion={isFirstVersion}
          />
        </div>
      </Dialog.Body>
    </Dialog>
  );
}
