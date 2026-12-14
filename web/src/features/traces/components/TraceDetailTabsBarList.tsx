import { type ReactNode } from "react";
import { useTranslation } from "react-i18next";

import { SkeletonText } from "@/src/components/design-system/SkeletonText/SkeletonText";
import { Tabs } from "@/src/components/design-system/Tabs/Tabs";

import type { DetailTab } from "../contexts/SelectionProvider";

const rowClassName = "flex h-9 shrink-0 items-center border-b";

type TraceDetailTabsBarListProps = {
  tabs: DetailTab[];
  logViewDescription: string;
  trailingControls: ReactNode;
};

/**
 * Tab bar for the trace and observation detail panels. Which tabs a panel
 * shows depends on the trace, the project role, and the enabled features, so
 * the row is anywhere between two and five tabs wide; the ones that do not fit
 * next to the trailing controls move behind an overflow menu.
 */
export function TraceDetailTabsBarList(
  props: TraceDetailTabsBarListProps | { isLoading: true },
) {
  if ("isLoading" in props) return <TraceDetailTabsBarListLoading />;
  return <LoadedTraceDetailTabsBarList {...props} />;
}

/** Label bars in trigger-sized slots, no menu; the view toggle as one block. */
function TraceDetailTabsBarListLoading() {
  const { t } = useTranslation("traces");
  const labels: Record<DetailTab, string> = {
    preview: t("detail.tabs.preview", { defaultValue: "Preview" }),
    attributes: t("detail.tabs.metadata", { defaultValue: "Metadata" }),
    scores: t("detail.tabs.scores", { defaultValue: "Scores" }),
    log: t("detail.tabs.logView", { defaultValue: "Log View" }),
  };
  return (
    <div className={rowClassName}>
      <div className="flex min-w-0 flex-1 items-center overflow-hidden text-sm">
        {(["preview", "attributes", "scores"] as const).map((tab) => (
          <div key={tab} className="px-4">
            <SkeletonText length={labels[tab].length} />
          </div>
        ))}
      </div>
      <div className="h-fit shrink-0 py-0.5 pr-4 pl-2">
        <div className="bg-skeleton h-6 w-32 rounded-md" />
      </div>
    </div>
  );
}

function LoadedTraceDetailTabsBarList({
  tabs,
  logViewDescription,
  trailingControls,
}: TraceDetailTabsBarListProps) {
  const { t } = useTranslation("traces");
  const labels: Record<DetailTab, string> = {
    preview: t("detail.tabs.preview", { defaultValue: "Preview" }),
    attributes: t("detail.tabs.metadata", { defaultValue: "Metadata" }),
    scores: t("detail.tabs.scores", { defaultValue: "Scores" }),
    log: t("detail.tabs.logView", { defaultValue: "Log View" }),
  };
  return (
    <div className={rowClassName}>
      <Tabs.List
        variant="underline"
        overflow="menu"
        aria-label={t("detail.tabListAria", { defaultValue: "Detail views" })}
      >
        {tabs.map((tab) => (
          <Tabs.Trigger
            key={tab}
            value={tab}
            label={labels[tab]}
            tooltip={tab === "log" ? logViewDescription : undefined}
          />
        ))}
      </Tabs.List>
      {trailingControls}
    </div>
  );
}
