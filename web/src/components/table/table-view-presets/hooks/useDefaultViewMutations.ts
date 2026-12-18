import { useTranslation } from "react-i18next";
import { api } from "@/src/utils/api";
import { showSuccessToast } from "@/src/features/notifications/showSuccessToast";
import { showErrorToast } from "@/src/features/notifications/showErrorToast";
import { type DefaultViewScope } from "@langfuse/shared/src/server";
import { classifyTrpcToastError } from "@/src/utils/trpcErrorClassification";

interface UseDefaultViewMutationsProps {
  tableName: string;
  projectId: string;
}

export function useDefaultViewMutations({
  tableName,
  projectId,
}: UseDefaultViewMutationsProps) {
  const { t } = useTranslation("table");
  const utils = api.useUtils();

  const setAsDefault = api.TableViewPresets.setAsDefault.useMutation({
    onSuccess: (_, variables) => {
      utils.TableViewPresets.getDefault.invalidate({
        projectId,
        viewName: tableName,
      });
      utils.TableViewPresets.getDefaultAssignments.invalidate({
        projectId,
        viewName: tableName,
      });
      const scopeLabel = t(variables.scope === "user" ? "your" : "project", {
        defaultValue: variables.scope === "user" ? "your" : "project",
      });
      showSuccessToast({
        operation: "saved_view.default_set",
        title: t("defaultViewSet", { defaultValue: "Default view set" }),
        description: t("defaultSetDescription", {
          defaultValue: "Set as {{scopeLabel}} default",
          scopeLabel,
        }),
      });
    },
    onError: (error) => {
      showErrorToast(
        t("failedToSetDefault", { defaultValue: "Failed to set default" }),
        error.message,
        classifyTrpcToastError(error, "saved_view.default_set"),
      );
    },
  });

  const clearDefault = api.TableViewPresets.clearDefault.useMutation({
    onSuccess: (_, variables) => {
      utils.TableViewPresets.getDefault.invalidate({
        projectId,
        viewName: tableName,
      });
      utils.TableViewPresets.getDefaultAssignments.invalidate({
        projectId,
        viewName: tableName,
      });
      const scopeLabel = variables.scope === "user" ? "Your" : "Project";
      showSuccessToast({
        operation: "saved_view.default_clear",
        title: t("defaultCleared", { defaultValue: "Default cleared" }),
        description: t("defaultClearedDescription", {
          defaultValue: "{{scopeLabel}} default view cleared",
          scopeLabel,
        }),
      });
    },
    onError: (error) => {
      showErrorToast(
        t("failedToClearDefault", { defaultValue: "Failed to clear default" }),
        error.message,
        classifyTrpcToastError(error, "saved_view.default_clear"),
      );
    },
  });

  const setViewAsDefault = (viewId: string, scope: DefaultViewScope) => {
    setAsDefault.mutate({
      projectId,
      viewId,
      viewName: tableName,
      scope,
    });
  };

  const clearViewDefault = (scope: DefaultViewScope) => {
    clearDefault.mutate({
      projectId,
      viewName: tableName,
      scope,
    });
  };

  return {
    setViewAsDefault,
    clearViewDefault,
    isSettingDefault: setAsDefault.isPending,
  };
}
