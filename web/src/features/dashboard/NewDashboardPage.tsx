import { useState } from "react";
import { useRouter } from "next/router";
import { useTranslation } from "react-i18next";
import { api } from "@/src/utils/api";
import Page from "@/src/components/layouts/Page";
import { Button } from "@/src/components/ui/button";
import { Input } from "@/src/components/ui/input";
import { Textarea } from "@/src/components/ui/textarea";
import { Label } from "@/src/components/ui/label";
import { showSuccessToast } from "@/src/features/notifications/showSuccessToast";
import { showErrorToast } from "@/src/features/notifications/showErrorToast";
import { useHasProjectAccess } from "@/src/features/rbac/utils/checkProjectAccess";
import { classifyTrpcToastError } from "@/src/utils/trpcErrorClassification";

export default function NewDashboardPage() {
  const router = useRouter();
  const { projectId } = router.query as { projectId: string };

  // State for new dashboard
  const [dashboardName, setDashboardName] = useState("New Dashboard");
  const [dashboardDescription, setDashboardDescription] = useState("");

  // Check project access
  const hasCUDAccess = useHasProjectAccess({
    projectId,
    scope: "dashboards:CUD",
  });

  // Mutation for creating a new dashboard
  const { t } = useTranslation("dashboards");
  const createDashboard = api.dashboard.createDashboard.useMutation({
    onSuccess: (data) => {
      showSuccessToast({
        operation: "dashboard.create",
        title: t("dashboardCreatedTitle", {
          defaultValue: "Dashboard created",
        }),
        description: t("dashboardCreatedDescription", {
          defaultValue: "Your new dashboard has been created successfully",
        }),
      });
      // Navigate to the newly created dashboard
      router.push(`/project/${projectId}/dashboards/${data.id}`);
    },
    onError: (error) => {
      showErrorToast(
        t("dashboardCreateError", { defaultValue: "Error creating dashboard" }),
        error.message,
        classifyTrpcToastError(error, "dashboard.create"),
      );
    },
  });

  // Handle form submission
  const handleCreateDashboard = () => {
    if (dashboardName.trim()) {
      createDashboard.mutate({
        projectId,
        name: dashboardName,
        description: dashboardDescription,
      });
    } else {
      showErrorToast(
        t("validationError", { defaultValue: "Validation error" }),
        t("dashboardNameRequired", {
          defaultValue: "Dashboard name is required",
        }),
        {
          operation: "dashboard.create",
          errorOrigin: "frontend",
          errorCategory: "user_input",
        },
      );
    }
  };

  return (
    <Page
      withPadding
      headerProps={{
        title: t("createDashboardTitle", { defaultValue: "Create Dashboard" }),
        help: {
          description: t("createDashboardHelpDescription", {
            defaultValue: "Create a new dashboard for your project",
          }),
        },
        actionButtonsRight: (
          <>
            <Button
              variant="outline"
              onClick={() => router.push(`/project/${projectId}/dashboards`)}
            >
              {t("edit.cancel", { defaultValue: "Cancel" })}
            </Button>
            <Button
              onClick={handleCreateDashboard}
              disabled={
                !dashboardName.trim() ||
                createDashboard.isPending ||
                !hasCUDAccess
              }
              loading={createDashboard.isPending}
            >
              {t("createAction", { defaultValue: "Create" })}
            </Button>
          </>
        ),
      }}
    >
      <div className="mx-auto my-8 max-w-xl space-y-6">
        <div className="space-y-2">
          <Label htmlFor="dashboard-name">
            {t("edit.namePlaceholder", { defaultValue: "Dashboard name" })}
          </Label>
          <Input
            id="dashboard-name"
            value={dashboardName}
            onChange={(e) => {
              setDashboardName(e.target.value);
            }}
            placeholder={t("enterDashboardName", {
              defaultValue: "Enter dashboard name",
            })}
            required
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="dashboard-description">
            {t("edit.description", { defaultValue: "Description" })}
          </Label>
          <Textarea
            id="dashboard-description"
            value={dashboardDescription}
            onChange={(e) => {
              setDashboardDescription(e.target.value);
            }}
            placeholder={t("dashboardDescriptionPlaceholder", {
              defaultValue:
                "Describe the purpose of this dashboard. Optional, but very helpful.",
            })}
            rows={4}
          />
        </div>

        <div className="text-muted-foreground text-sm">
          <p>
            {t("afterCreateHint", {
              defaultValue:
                "After creating the dashboard, you can add widgets to visualize your data.",
            })}
          </p>
        </div>
      </div>
    </Page>
  );
}
