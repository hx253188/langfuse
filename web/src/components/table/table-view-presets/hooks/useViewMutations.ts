import { useTranslation } from "react-i18next";
import { showSuccessToast } from "@/src/features/notifications/showSuccessToast";
import { showErrorToast } from "@/src/features/notifications/showErrorToast";
import { api } from "@/src/utils/api";
import { copyTextToClipboard } from "@/src/utils/clipboard";
import type { TableViewPresetState } from "@langfuse/shared";

type UseViewMutationsProps = {
  handleSetViewId: (viewId: string | null) => void;
  applyViewState: (view: TableViewPresetState) => void;
};

export const useViewMutations = ({
  handleSetViewId,
  applyViewState,
}: UseViewMutationsProps) => {
  const { t } = useTranslation("table");
  const utils = api.useUtils();

  const createMutation = api.TableViewPresets.create.useMutation({
    onSuccess: (data) => {
      utils.TableViewPresets.getByTableName.invalidate();
      applyViewState(data.view);
      handleSetViewId(data.view.id);
    },
  });

  const updateConfigMutation = api.TableViewPresets.update.useMutation({
    onSuccess: (data) => {
      utils.TableViewPresets.getById.invalidate({
        viewId: data.view.id,
      });
      utils.TableViewPresets.getByTableName.invalidate();
      showSuccessToast({
        operation: "saved_view.update",
        title: t("viewUpdated", { defaultValue: "View updated" }),
        description: t("viewUpdatedDescription", {
          defaultValue:
            "{{name}} has been updated to reflect your current table state",
          name: data.view.name,
        }),
      });
    },
  });

  const updateNameMutation = api.TableViewPresets.updateName.useMutation({
    onSuccess: () => {
      utils.TableViewPresets.getByTableName.invalidate();
    },
  });

  const deleteMutation = api.TableViewPresets.delete.useMutation({
    onSuccess: () => {
      utils.TableViewPresets.getByTableName.invalidate();
      handleSetViewId(null);
    },
  });

  const generatePermalinkMutation =
    api.TableViewPresets.generatePermalink.useMutation({
      onSuccess: (data) => {
        // Toast on the clipboard write's resolution so a permission failure
        // surfaces an error instead of falsely reporting success.
        copyTextToClipboard(data)
          .then(() =>
            showSuccessToast({
              operation: "saved_view.permalink_copy",
              title: t("permalinkCopiedTitle", {
                defaultValue: "Permalink copied to clipboard",
              }),
              description: t("permalinkCopiedDescription", {
                defaultValue: "You can now share the permalink with others",
              }),
            }),
          )
          .catch(() =>
            showErrorToast(
              t("failedToCopyPermalink", {
                defaultValue: "Failed to copy permalink",
              }),
              t("clipboardWriteFailed", {
                defaultValue:
                  "Could not write to the clipboard. Please copy the link manually.",
              }),
              {
                operation: "saved_view.permalink_copy",
                errorOrigin: "frontend",
                errorCategory: "permission",
              },
              "WARNING",
            ),
          );
      },
    });

  return {
    createMutation,
    updateConfigMutation,
    updateNameMutation,
    deleteMutation,
    generatePermalinkMutation,
  };
};
