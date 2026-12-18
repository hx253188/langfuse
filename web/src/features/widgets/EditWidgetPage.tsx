import { useTranslation } from "react-i18next";
import { INVALID_WIDGET_MESSAGE } from "./components/InvalidWidgetCard";
import { SavedWidgetEditor } from "./components/SavedWidgetEditor";
import { useRouter } from "next/router";
import Page from "@/src/components/layouts/Page";
import { ErrorPage } from "@/src/components/ErrorPage";
import { api } from "@/src/utils/api";
import { useReadPath } from "@/src/features/events/hooks/useReadPath";

export default function EditWidgetPage() {
  const { t } = useTranslation("dashboards");
  const router = useRouter();
  const { projectId, widgetId, dashboardId } = router.query as {
    projectId: string;
    widgetId: string;
    dashboardId?: string;
  };

  // The form derives its view/version declaration from the read path at
  // mount — an unresolved session would seed a v4 user's editor as v3.
  const { isResolved } = useReadPath();
  const {
    data: widgetData,
    isError: isWidgetError,
    isSuccess: isWidgetSuccess,
  } = api.dashboardWidgets.get.useQuery(
    {
      projectId,
      widgetId,
    },
    {
      enabled: Boolean(projectId) && Boolean(widgetId),
    },
  );

  if (isWidgetError || (isWidgetSuccess && !widgetData))
    return (
      <Page
        withPadding
        headerProps={{
          title: t("editWidget", { defaultValue: "Edit widget" }),
        }}
      >
        <ErrorPage
          title={t("widgetUnavailable", { defaultValue: "Widget unavailable" })}
          message={t("widgetLoadFailedMessage", {
            defaultValue:
              "This widget could not be loaded. It may have been removed, use an unsupported format, or be unavailable to your account.",
          })}
          additionalButton={{
            label: t("backToWidgets", { defaultValue: "Back to widgets" }),
            href: `/project/${projectId}/widgets`,
          }}
        />
      </Page>
    );

  if (widgetData?.invalid)
    return (
      <Page withPadding headerProps={{ title: widgetData.name }}>
        <ErrorPage
          title={t("invalidWidgetConfiguration", {
            defaultValue: "Invalid widget configuration",
          })}
          message={INVALID_WIDGET_MESSAGE}
          additionalButton={{
            label: t("backToWidgets", { defaultValue: "Back to widgets" }),
            href: `/project/${projectId}/widgets`,
          }}
        />
      </Page>
    );

  if (widgetData && isResolved)
    return (
      <SavedWidgetEditor
        projectId={projectId}
        dashboardId={dashboardId}
        widget={widgetData}
      />
    );

  return (
    <Page
      withPadding
      headerProps={{
        title: t("editWidget", { defaultValue: "Edit widget" }),
        help: {
          description: t("editWidgetHelp", {
            defaultValue: "Edit an existing widget",
          }),
        },
      }}
    >
      <div className="flex h-[300px] items-center justify-center">
        <p className="text-muted-foreground">Loading...</p>
      </div>
    </Page>
  );
}
