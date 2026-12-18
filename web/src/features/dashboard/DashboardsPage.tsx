import { useTranslation } from "react-i18next";
import { useRouter } from "next/router";
import Page from "@/src/components/layouts/Page";
import { ConnectedDashboardTable } from "@/src/features/dashboard/components/DashboardTable/ConnectedDashboardTable";
import { ConnectedNewDashboardDialogController } from "@/src/features/dashboard/components/ConnectedNewDashboardDialogController";
import { ActionButton } from "@/src/components/ActionButton";
import { PlusIcon } from "@langfuse/icons";
import { useHasProjectAccess } from "@/src/features/rbac/utils/checkProjectAccess";
import {
  getDashboardTabs,
  DASHBOARD_TABS,
} from "@/src/features/navigation/utils/dashboard-tabs";

export default function DashboardsPage() {
  const { t: tNav } = useTranslation("nav");
  const { t } = useTranslation("dashboards");
  const router = useRouter();
  const { projectId } = router.query as { projectId: string };
  const hasCUDAccess = useHasProjectAccess({
    projectId,
    scope: "dashboards:CUD",
  });

  return (
    <ConnectedNewDashboardDialogController projectId={projectId}>
      {({ openDialog }) => (
        <Page
          headerProps={{
            title: tNav("nav:Dashboards", { defaultValue: "Dashboards" }),
            help: {
              description: t("dashboardsHelpDescription", {
                defaultValue: "Manage and create dashboards for your project.",
              }),
              href: "https://langfuse.com/docs/metrics/features/custom-dashboards",
            },
            tabsProps: {
              tabs: getDashboardTabs(projectId),
              activeTab: DASHBOARD_TABS.DASHBOARDS,
            },
            actionButtonsRight: (
              <ActionButton
                icon={
                  <PlusIcon size="base" color="default" aria-hidden="true" />
                }
                hasAccess={hasCUDAccess}
                onClick={() => openDialog()}
                trackingEventName="dashboard:new_dashboard_form_open"
                variant="default"
              >
                {t("newDashboard", { defaultValue: "New dashboard" })}
              </ActionButton>
            ),
          }}
        >
          <ConnectedDashboardTable />
        </Page>
      )}
    </ConnectedNewDashboardDialogController>
  );
}
