/* eslint-disable @repo/no-length-as-boolean */
import { useTranslation } from "react-i18next";
import { useMemo } from "react";

import { ConfirmationDialogController } from "@/src/components/design-system/ConfirmationDialogController/ConfirmationDialogController";
import { type AsyncTableData } from "@/src/components/design-system/table/Table";
import { showErrorToast } from "@/src/features/notifications/showErrorToast";
import { showSuccessToast } from "@/src/features/notifications/showSuccessToast";
import { api } from "@/src/utils/api";
import { classifyTrpcToastError } from "@/src/utils/trpcErrorClassification";
import {
  WebCalloutSettingsTable,
  type WebCalloutEndpoint,
} from "./WebCalloutSettingsTable";

export function ConnectedWebCalloutSettingsTable({
  projectId,
  onCreate,
  onEdit,
}: {
  projectId: string;
  onCreate: () => void;
  onEdit: (endpoint: WebCalloutEndpoint) => void;
}) {
  const { t } = useTranslation("settings");
  const utils = api.useUtils();
  const endpoints = api.webCallouts.all.useQuery({ projectId });
  const deleteMutation = api.webCallouts.delete.useMutation({
    onSuccess: async () => {
      await utils.webCallouts.invalidate();
      showSuccessToast({
        operation: "web_callout_endpoint.delete",
        title: t("Callout endpoint deleted", {
          defaultValue: "Callout endpoint deleted",
        }),
        description: t("The endpoint was removed from this project.", {
          defaultValue: "The endpoint was removed from this project.",
        }),
      });
    },
    onError: (error) => {
      showErrorToast(
        "Failed to delete callout endpoint",
        error.message,
        classifyTrpcToastError(error, "web_callout_endpoint.delete"),
      );
    },
  });

  const data = useMemo<AsyncTableData<WebCalloutEndpoint[]>>(() => {
    if (endpoints.isLoading) return { status: "loading" };
    if (endpoints.isError) {
      return {
        status: "error",
        error: t("Failed to load the callout endpoint. Please try again.", {
          defaultValue:
            "Failed to load the callout endpoint. Please try again.",
        }),
      };
    }
    return { status: "success", data: endpoints.data ?? [] };
  }, [endpoints.data, endpoints.isError, endpoints.isLoading, t]);

  const disabledReason = useMemo(() => {
    if (endpoints.isLoading) {
      return t("Loading callout endpoint configuration.", {
        defaultValue: "Loading callout endpoint configuration.",
      });
    }
    if (endpoints.isError) {
      return t("Could not load the callout endpoint configuration.", {
        defaultValue: "Could not load the callout endpoint configuration.",
      });
    }
    if (endpoints.data?.length) {
      return t("Currently you can only create one callout per project.", {
        defaultValue: "Currently you can only create one callout per project.",
      });
    }
    return undefined;
  }, [endpoints.data, endpoints.isError, endpoints.isLoading, t]);

  return (
    <ConfirmationDialogController<WebCalloutEndpoint>
      title={t("Delete Callout Endpoint", {
        defaultValue: "Delete Callout Endpoint",
      })}
      text={t(
        "This removes the configured endpoint and hides the web callout action.",
        {
          defaultValue:
            "This removes the configured endpoint and hides the web callout action.",
        },
      )}
      confirmLabel={t("Delete endpoint", { defaultValue: "Delete endpoint" })}
      variant="destructive"
      loading={deleteMutation.isPending}
      onConfirm={(endpoint) =>
        deleteMutation.mutateAsync({ projectId, id: endpoint.id })
      }
    >
      {({ openDialog }) => (
        <WebCalloutSettingsTable
          data={data}
          noResultsMessage="No callout endpoint configured."
          createAction={{ disabledReason, onClick: onCreate }}
          onEdit={onEdit}
          onDelete={openDialog}
        />
      )}
    </ConfirmationDialogController>
  );
}
