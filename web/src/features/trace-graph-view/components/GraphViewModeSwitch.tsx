import React from "react";
import { useTranslation } from "react-i18next";
import { Combine, Route, type IconComponent } from "@langfuse/icons";

import { Tabs } from "@/src/components/design-system/Tabs/Tabs";
import { type GraphViewMode } from "../types";

/**
 * Segmented mode switch overlaid on the graph canvas.
 */
const MODES: {
  mode: GraphViewMode;
  icon: IconComponent;
}[] = [
  {
    mode: "aggregated",
    icon: Combine,
  },
  {
    mode: "expanded",
    icon: Route,
  },
];

export function GraphViewModeSwitch({
  value,
  onChange,
}: {
  value: GraphViewMode;
  onChange: (mode: GraphViewMode) => void;
}) {
  const { t } = useTranslation("traces");
  return (
    <div className="bg-background/80 rounded-md backdrop-blur">
      <Tabs
        value={value}
        onValueChange={(mode) => onChange(mode as GraphViewMode)}
      >
        <Tabs.List
          variant="inset"
          size="md"
          aria-label={t("graph.modeAria", { defaultValue: "Graph mode" })}
        >
          {MODES.map(({ mode, icon: Icon }) => {
            const label =
              mode === "aggregated"
                ? t("graph.aggregated", { defaultValue: "Aggregated" })
                : t("graph.expanded", { defaultValue: "Expanded" });
            const title =
              mode === "aggregated"
                ? t("graph.aggregatedTitle", {
                    defaultValue:
                      "Repeated steps grouped into one node — the overall shape",
                  })
                : t("graph.expandedTitle", {
                    defaultValue:
                      "Every call as its own node, in the order it ran",
                  });
            return (
              <Tabs.Trigger key={mode} value={mode} title={title}>
                <Icon aria-hidden="true" size="base" />
                {/* Icons only on narrow canvases so the switch never collides
                    with the zoom stack. */}
                <span className="@max-[340px]/graphcanvas:sr-only">
                  {label}
                </span>
              </Tabs.Trigger>
            );
          })}
        </Tabs.List>
      </Tabs>
    </div>
  );
}
