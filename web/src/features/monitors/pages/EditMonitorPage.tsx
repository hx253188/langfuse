/* oxlint-disable eqeqeq -- tRPC error code guard matches existing APIError typing */
/* eslint-disable @typescript-eslint/no-use-before-define */
import { useRouter } from "next/router";
import { useState } from "react";
import { useTranslation } from "react-i18next";

import { ErrorPage } from "@/src/components/ErrorPage";
import Page from "@/src/components/layouts/Page";
import { Trash2 } from "@langfuse/icons";
import { Button } from "@/src/components/design-system/Button/Button";
import { DeleteMonitorDialogController } from "@/src/features/monitors/components/DeleteMonitorDialogController/DeleteMonitorDialogController";
import { MonitorForm } from "@/src/features/monitors/components/MonitorForm";
import { MonitorPagePermissions } from "@/src/features/monitors/components/MonitorPagePermissions";
import { invalidateMonitorQueriesAfterDelete } from "@/src/features/monitors/fns/invalidateMonitorQueriesAfterDelete";
import { showErrorToast } from "@/src/features/notifications/showErrorToast";
import { showSuccessToast } from "@/src/features/notifications/showSuccessToast";
import { useHasProjectAccess } from "@/src/features/rbac/utils/checkProjectAccess";
import { api, type APIError } from "@/src/utils/api";
import { classifyTrpcToastError } from "@/src/utils/trpcErrorClassification";
import { type Monitor } from "@langfuse/shared/monitors";

/** EditMonitorPage gates the edit-monitor route and defers all data fetching to EditMonitorPageContent so blocked users never trigger the monitor query. */
export default function EditMonitorPage() {
  return (
    <MonitorPagePermissions scope="alerts:read">
      <EditMonitorPageRouter />
    </MonitorPagePermissions>
  );
}

/** EditMonitorPageRouter fetches data and renders loading, error and editor pages based on the state of the query */
function EditMonitorPageRouter() {
  const router = useRouter();
  const projectId = router.query.projectId as string;
  const monitorId = router.query.monitorId as string;

  const { data, error, isPending } = api.monitors.get.useQuery(
    { projectId, id: monitorId },
    { enabled: Boolean(monitorId) },
  );

  if (isPending) {
    return <EditMonitorLoadingPage projectId={projectId} />;
  }

  if (error) {
    return <GetMonitorErrorPage error={error} />;
  }

  return <EditMonitorFormPage monitor={data} />;
}

/** EditMonitorFormPage renders the edit monitors form */
const EditMonitorFormPage = ({ monitor }: { monitor: Monitor }) => {
  const { t } = useTranslation("monitors");
  const router = useRouter();
  const utils = api.useUtils();
  const [liveName, setLiveName] = useState(monitor.name);
  const headerProps = useMonitorEditHeaderProps(monitor.projectId, liveName);
  const canDelete = useHasProjectAccess({
    projectId: monitor.projectId,
    scope: "alerts:CUD",
  });
  const deleteMonitor = api.monitors.delete.useMutation({
    onSuccess: async () => {
      await invalidateMonitorQueriesAfterDelete(utils.monitors);
      showSuccessToast({
        operation: "monitor.delete",
        title: t("alertDeleted", { defaultValue: "Alert deleted" }),
        description: `"${monitor.name}" has been deleted.`,
      });
      await router.replace(`/project/${monitor.projectId}/alerts`);
    },
    onError: (error) =>
      showErrorToast(
        t("failedToDeleteAlert", { defaultValue: "Failed to delete alert" }),
        error.message,
        classifyTrpcToastError(error, "monitor.delete"),
      ),
  });

  return (
    <Page
      withPadding
      headerProps={{
        ...headerProps,
        hideTitleRow: true,
      }}
    >
      <MonitorForm
        projectId={monitor.projectId}
        monitor={monitor}
        onNameChange={setLiveName}
        secondaryAction={
          canDelete && (
            <DeleteMonitorDialogController
              monitorName={monitor.name}
              deleting={deleteMonitor.isPending}
              onDelete={async () => {
                await deleteMonitor.mutateAsync({
                  projectId: monitor.projectId,
                  id: monitor.id,
                });
              }}
            >
              {({ openDialog }) => (
                <Button
                  type="button"
                  variant="destructive"
                  icon={Trash2}
                  text={t("deleteAlert", { defaultValue: "Delete alert" })}
                  onClick={openDialog}
                />
              )}
            </DeleteMonitorDialogController>
          )
        }
      />
    </Page>
  );
};

/** GetMonitorErrorPage renders the error message returned by the api.monitors.get method */
const GetMonitorErrorPage = ({ error }: { error: APIError }) => {
  const { t } = useTranslation("monitors");
  if (error?.data?.code == "NOT_FOUND") {
    return (
      <ErrorPage
        title={t("alertNotFound", { defaultValue: "Alert not found" })}
        message={t("alertNotFoundMessage", {
          defaultValue: "This alert doesn't exist or has been deleted.",
        })}
      />
    );
  }

  return (
    <ErrorPage
      title={t("alertCouldNotBeEdited", {
        defaultValue: "Alert could not be edited",
      })}
      message={error.message}
    />
  );
};

/** EditMonitorLoadingPage renders a loading page while the monitor is loading */
const EditMonitorLoadingPage = ({ projectId }: { projectId: string }) => {
  const headerProps = useMonitorEditHeaderProps(projectId);
  return <Page withPadding headerProps={headerProps} />;
};

/** useMonitorEditHeaderProps translates the edit page header, including the live monitor name. */
const useMonitorEditHeaderProps = (projectId: string, monitorName?: string) => {
  const { t } = useTranslation("monitors");
  const { t: tNav } = useTranslation("nav");
  return {
    title: monitorName
      ? t("editAlertWithName", {
          defaultValue: `Edit Alert - ${monitorName}`,
          name: monitorName,
        })
      : t("editAlert", { defaultValue: "Edit Alert" }),
    breadcrumb: [
      {
        name: tNav("Alerts", { defaultValue: "Alerts" }),
        href: `/project/${projectId}/alerts`,
      },
    ],
  };
};
