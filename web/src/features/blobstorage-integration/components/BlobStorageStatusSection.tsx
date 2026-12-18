import { useTranslation } from "react-i18next";
import Header from "@/src/components/layouts/header";
import { Banner } from "@/src/components/design-system/Banner/Banner";
import { Card } from "@/src/components/ui/card";
import { BlobStorageExportMode } from "@langfuse/shared";
import { type RouterOutputs } from "@/src/utils/api";

type BlobStorageIntegrationConfig = NonNullable<
  RouterOutputs["blobStorageIntegration"]["get"]["config"]
>;

const EXPORT_MODE_LABEL_KEYS: Record<BlobStorageExportMode, string> = {
  [BlobStorageExportMode.FULL_HISTORY]: "exportModeFullHistory",
  [BlobStorageExportMode.FROM_TODAY]: "exportModeFromSetupDate",
  [BlobStorageExportMode.FROM_CUSTOM_DATE]: "exportModeFromCustomDate",
};

const EXPORT_MODE_LABEL_DEFAULTS: Record<BlobStorageExportMode, string> = {
  [BlobStorageExportMode.FULL_HISTORY]: "Full history",
  [BlobStorageExportMode.FROM_TODAY]: "From setup date",
  [BlobStorageExportMode.FROM_CUSTOM_DATE]: "From custom date",
};

export const BlobStorageStatusSection = ({
  config,
}: {
  config: BlobStorageIntegrationConfig;
}) => {
  const { t } = useTranslation("settings");
  const exportModeLabel = config.exportMode
    ? t(EXPORT_MODE_LABEL_KEYS[config.exportMode], {
        defaultValue: EXPORT_MODE_LABEL_DEFAULTS[config.exportMode],
      })
    : undefined;
  return (
    <>
      <Header title={t("status", { defaultValue: "Status" })} />
      {config.lastError && (
        <div className="mb-4">
          <Banner
            variant="error"
            title={t("lastExportFailed", {
              defaultValue: "Last export failed",
            })}
          >
            <span className="ph-no-capture">{config.lastError}</span>
            {config.lastErrorAt && (
              <>
                <br />
                {new Date(config.lastErrorAt).toLocaleString()}
              </>
            )}
          </Banner>
        </div>
      )}
      <Card className="p-3">
        <div className="grid grid-cols-[auto,1fr] gap-x-4 gap-y-1 text-sm">
          <span className="text-muted-foreground">Data exported up to</span>
          <span>
            {config.lastSyncAt
              ? new Date(config.lastSyncAt).toLocaleString()
              : "Never (pending)"}
          </span>
          {config.nextSyncAt && (
            <>
              <span className="text-muted-foreground">
                Next export scheduled
              </span>
              <span>{new Date(config.nextSyncAt).toLocaleString()}</span>
            </>
          )}
          <span className="text-muted-foreground">Export mode</span>
          <span>
            {exportModeLabel ?? t("unknown", { defaultValue: "Unknown" })}
          </span>
          {(config.exportMode === BlobStorageExportMode.FROM_CUSTOM_DATE ||
            config.exportMode === BlobStorageExportMode.FROM_TODAY) &&
            config.exportStartDate && (
              <>
                <span className="text-muted-foreground">Export start date</span>
                <span>
                  {new Date(config.exportStartDate).toLocaleDateString()}
                </span>
              </>
            )}
        </div>
      </Card>
    </>
  );
};
