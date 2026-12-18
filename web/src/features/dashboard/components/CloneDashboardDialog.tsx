import { Banner } from "@/src/components/design-system/Banner/Banner";
import { Dialog } from "@/src/components/design-system/Dialog/Dialog";
import { useTranslation } from "react-i18next";

export function CloneDashboardDialog({
  dashboardName,
  setAsHome,
  hasPendingChange,
  continuesCardEdit = false,
  existingCloneName,
  isPending,
  onConfirm,
  onOpenExisting,
}: {
  dashboardName: string;
  setAsHome: boolean;
  hasPendingChange: boolean;
  continuesCardEdit?: boolean;
  existingCloneName?: string;
  isPending: boolean;
  onConfirm: () => void;
  onOpenExisting: () => void;
}) {
  const { t } = useTranslation("dashboards");
  return (
    <Dialog
      title={t("clone.title", { defaultValue: "Clone dashboard" })}
      actions={[
        {
          label: t("clone.action", { defaultValue: "Clone" }),
          loading: isPending,
          onClick: onConfirm,
        },
      ]}
    >
      <Dialog.Body>
        <p className="text-muted-foreground">
          The dashboard{" "}
          <span className="text-foreground font-bold">
            &ldquo;{dashboardName}&rdquo;
          </span>{" "}
          is maintained by Melwatch and can&rsquo;t be edited directly. Clone it
          to create an editable version in this project.
          {hasPendingChange && " Your change will be applied to the clone."}
          {setAsHome && " The clone will become your Home dashboard."}
        </p>
        {continuesCardEdit && (
          <p className="text-muted-foreground">
            The selected card will open in the widget editor in your copy.
          </p>
        )}
        {existingCloneName && (
          <Banner
            actions={[
              {
                text: t("clone.openExisting", {
                  defaultValue: "Open existing clone",
                }),
                disabled: isPending,
                onClick: onOpenExisting,
              },
            ]}
          >
            This project already has a dashboard named{" "}
            <span className="font-bold">&ldquo;{existingCloneName}&rdquo;</span>
            .
            {hasPendingChange
              ? " Opening it won’t apply your current change."
              : ""}
          </Banner>
        )}
      </Dialog.Body>
    </Dialog>
  );
}
