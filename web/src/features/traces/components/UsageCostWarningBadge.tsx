import { TriangleAlert } from "@langfuse/icons";
import { Metric } from "@/src/components/design-system/Metric/Metric";
import { CustomTooltip } from "@/src/components/design-system/CustomTooltip/CustomTooltip";
import Link from "next/link";
import { useTranslation } from "react-i18next";

export function UsageCostWarningBadge({
  projectId,
  label,
  description,
}: {
  projectId: string;
  label: string;
  description: string;
}) {
  const { t } = useTranslation("traces");
  return (
    <CustomTooltip
      content={
        <div className="flex flex-col gap-1">
          <p className="text-xs">{description}</p>
          <div className="flex items-center gap-1.5">
            <Link
              className="text-link hover:text-link-hover inline-block max-w-full text-xs leading-normal font-bold"
              href={`/project/${encodeURIComponent(projectId)}/settings/models`}
              title={t("io.modelSettings", {
                defaultValue: "Model settings",
              })}
              prefetch={false}
            >
              <span
                className="inline-block max-w-full truncate align-middle leading-normal"
                title={t("io.modelSettings", {
                  defaultValue: "Model settings",
                })}
              >
                {t("io.modelSettings", {
                  defaultValue: "Model settings",
                })}
              </span>
            </Link>
            <span className="text-muted-foreground text-xs">·</span>
            <Link
              className="text-link hover:text-link-hover inline-block max-w-full text-xs leading-normal font-bold"
              href="https://langfuse.com/docs/observability/features/token-and-cost-tracking#ingest-usage-and-cost-manually"
              title={t("io.docs", { defaultValue: "Docs" })}
              prefetch={false}
              target="_blank"
              rel="noopener noreferrer"
            >
              <span
                className="inline-block max-w-full truncate align-middle leading-normal"
                title={t("io.docs", { defaultValue: "Docs" })}
              >
                {t("io.docs", { defaultValue: "Docs" })}
              </span>
            </Link>
          </div>
        </div>
      }
    >
      {({ getTriggerProps }) => (
        <span {...getTriggerProps()} className="inline-flex" tabIndex={0}>
          <Metric
            interactive
            icon={TriangleAlert}
            iconTone="warning"
            value={label}
          />
        </span>
      )}
    </CustomTooltip>
  );
}
