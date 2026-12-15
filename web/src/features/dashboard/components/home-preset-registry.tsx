import { type ReactNode, type Ref } from "react";
import type { HomeWidgetRecipeContext } from "@/src/features/dashboard-blocks/homeWidgetRecipes";
import { type DataCardActions } from "@/src/components/design-system/DataCard/DataCard";
import { type FilterState, type HomeDashboardPresetId } from "@langfuse/shared";
import { type ViewVersion } from "@langfuse/shared/query";
import { type DashboardDateRangeAggregationOption } from "@/src/utils/date-range-utils";
import { TracesBarListCard } from "@/src/features/dashboard/components/TracesBarListCard";
import { ModelCostTableCard } from "@/src/features/dashboard/components/ModelCostTableCard";
import { ScoresTableCard } from "@/src/features/dashboard/components/ScoresTableCard";
import { TracesAndObservationsTimeSeriesCard } from "@/src/features/dashboard/components/TracesAndObservationsTimeSeriesCard";
import { ModelUsageCard } from "@/src/features/dashboard/components/ModelUsageCard";
import { UserConsumptionCard } from "@/src/features/dashboard/components/UserConsumptionCard";
import { ScoresCard } from "@/src/features/dashboard/components/ScoresCard";
import { LatencyTableCard } from "@/src/features/dashboard/components/LatencyTableCard";
import { GenerationLatencyCard } from "@/src/features/dashboard/components/GenerationLatencyCard";
import { ScoreAnalytics } from "@/src/features/dashboard/components/score-analytics/ScoreAnalytics";

export type PresetSelection = Omit<HomeWidgetRecipeContext, "version">;
export type PresetSelectionActions = (
  selection: PresetSelection,
) => DataCardActions;

/**
 * Props bag a "preset" dashboard placement is rendered with. Derived by
 * PresetDashboardWidget from the surrounding dashboard's state (time range,
 * filters, scheduler) so the registered Home cards receive the same props the
 * bespoke Home page used to pass them.
 */
export interface PresetWidgetContext {
  actions?: DataCardActions;
  actionsForSelection?: PresetSelectionActions;
  projectId: string;
  /** Page-level filters WITHOUT the time window (time arrives as timestamps). */
  globalFilterState: FilterState;
  /** globalFilterState plus the time window as datetime filters — for legacy cards that expect it inline. */
  mergedFilterState: FilterState;
  fromTimestamp: Date;
  toTimestamp: Date;
  agg: DashboardDateRangeAggregationOption;
  isLoading: boolean;
  metricsVersion: ViewVersion;
  schedulerId?: string;
  /** Recharts sync group for legacy preset charts. */
  syncId: string;
  sync: {
    activeKey: string | undefined;
    onActiveKeyChange: (key: string | undefined) => void;
  };
  className: string;
  /** Intrinsic content wrapper measured in content-sized grid mode so the outer card can still fill its cell. */
  contentRef?: Ref<HTMLDivElement>;
}

/**
 * presetId → existing Home card component, rendered verbatim with its
 * existing data fetches (LFE-10693 phase 1: presets reuse today's queries
 * untouched). Keyed by the shared HomeDashboardPresetId union so this registry
 * and the curated Home dashboard definition cannot drift apart silently.
 */
const HOME_PRESETS: Record<
  HomeDashboardPresetId,
  (ctx: PresetWidgetContext) => ReactNode
> = {
  "home-traces": (ctx) => (
    <TracesBarListCard
      actions={ctx.actions}
      className={ctx.className}
      projectId={ctx.projectId}
      globalFilterState={ctx.globalFilterState}
      fromTimestamp={ctx.fromTimestamp}
      toTimestamp={ctx.toTimestamp}
      isLoading={ctx.isLoading}
      metricsVersion={ctx.metricsVersion}
      schedulerId={ctx.schedulerId}
    />
  ),
  "home-model-costs": (ctx) => (
    <ModelCostTableCard
      actions={ctx.actions}
      className={ctx.className}
      projectId={ctx.projectId}
      globalFilterState={ctx.globalFilterState}
      fromTimestamp={ctx.fromTimestamp}
      toTimestamp={ctx.toTimestamp}
      isLoading={ctx.isLoading}
      metricsVersion={ctx.metricsVersion}
      schedulerId={ctx.schedulerId}
    />
  ),
  "home-scores-table": (ctx) => (
    <ScoresTableCard
      actions={ctx.actions}
      className={ctx.className}
      projectId={ctx.projectId}
      globalFilterState={ctx.mergedFilterState}
      isLoading={ctx.isLoading}
      metricsVersion={ctx.metricsVersion}
    />
  ),
  "home-traces-obs-time-series": (ctx) => (
    <TracesAndObservationsTimeSeriesCard
      actions={ctx.actions}
      actionsForSelection={ctx.actionsForSelection}
      className={ctx.className}
      projectId={ctx.projectId}
      globalFilterState={ctx.globalFilterState}
      fromTimestamp={ctx.fromTimestamp}
      toTimestamp={ctx.toTimestamp}
      agg={ctx.agg}
      isLoading={ctx.isLoading}
      metricsVersion={ctx.metricsVersion}
      schedulerId={ctx.schedulerId}
      syncId={ctx.syncId}
      sync={ctx.sync}
    />
  ),
  "home-model-usage": (ctx) => (
    <ModelUsageCard
      actions={ctx.actions}
      actionsForSelection={ctx.actionsForSelection}
      fillHeight={ctx.className === "h-full"}
      projectId={ctx.projectId}
      globalFilterState={ctx.mergedFilterState}
      fromTimestamp={ctx.fromTimestamp}
      toTimestamp={ctx.toTimestamp}
      userAndEnvFilterState={ctx.globalFilterState}
      agg={ctx.agg}
      isLoading={ctx.isLoading}
      metricsVersion={ctx.metricsVersion}
      schedulerId={ctx.schedulerId}
      syncId={ctx.syncId}
      sync={ctx.sync}
    />
  ),
  "home-users": (ctx) => (
    <UserConsumptionCard
      actions={ctx.actions}
      actionsForSelection={ctx.actionsForSelection}
      className={ctx.className}
      projectId={ctx.projectId}
      globalFilterState={ctx.globalFilterState}
      fromTimestamp={ctx.fromTimestamp}
      toTimestamp={ctx.toTimestamp}
      isLoading={ctx.isLoading}
      metricsVersion={ctx.metricsVersion}
      schedulerId={ctx.schedulerId}
    />
  ),
  "home-chart-scores": (ctx) => (
    <ScoresCard
      actions={ctx.actions}
      fillHeight={ctx.className === "h-full"}
      agg={ctx.agg}
      projectId={ctx.projectId}
      globalFilterState={ctx.globalFilterState}
      fromTimestamp={ctx.fromTimestamp}
      toTimestamp={ctx.toTimestamp}
      isLoading={ctx.isLoading}
      metricsVersion={ctx.metricsVersion}
      schedulerId={ctx.schedulerId}
      syncId={ctx.syncId}
      sync={ctx.sync}
    />
  ),
  "home-latency-table-traces": (ctx) => (
    <LatencyTableCard
      kind="traces"
      actions={ctx.actions}
      className={ctx.className}
      projectId={ctx.projectId}
      globalFilterState={ctx.globalFilterState}
      fromTimestamp={ctx.fromTimestamp}
      toTimestamp={ctx.toTimestamp}
      isLoading={ctx.isLoading}
      metricsVersion={ctx.metricsVersion}
      schedulerId={ctx.schedulerId}
    />
  ),
  "home-latency-table-generations": (ctx) => (
    <LatencyTableCard
      kind="generations"
      actions={ctx.actions}
      className={ctx.className}
      projectId={ctx.projectId}
      globalFilterState={ctx.globalFilterState}
      fromTimestamp={ctx.fromTimestamp}
      toTimestamp={ctx.toTimestamp}
      isLoading={ctx.isLoading}
      metricsVersion={ctx.metricsVersion}
      schedulerId={ctx.schedulerId}
    />
  ),
  "home-latency-table-observations": (ctx) => (
    <LatencyTableCard
      kind="observations"
      actions={ctx.actions}
      className={ctx.className}
      projectId={ctx.projectId}
      globalFilterState={ctx.globalFilterState}
      fromTimestamp={ctx.fromTimestamp}
      toTimestamp={ctx.toTimestamp}
      isLoading={ctx.isLoading}
      metricsVersion={ctx.metricsVersion}
      schedulerId={ctx.schedulerId}
    />
  ),
  "home-generation-latency": (ctx) => (
    <GenerationLatencyCard
      actions={ctx.actions}
      actionsForSelection={ctx.actionsForSelection}
      className={ctx.className}
      projectId={ctx.projectId}
      agg={ctx.agg}
      globalFilterState={ctx.globalFilterState}
      fromTimestamp={ctx.fromTimestamp}
      toTimestamp={ctx.toTimestamp}
      isLoading={ctx.isLoading}
      metricsVersion={ctx.metricsVersion}
      schedulerId={ctx.schedulerId}
      syncId={ctx.syncId}
      sync={ctx.sync}
    />
  ),
  "home-score-analytics": (ctx) => (
    <ScoreAnalytics
      actions={ctx.actions}
      actionsForSelection={ctx.actionsForSelection}
      className={ctx.className}
      contentRef={ctx.contentRef}
      agg={ctx.agg}
      projectId={ctx.projectId}
      globalFilterState={ctx.globalFilterState}
      fromTimestamp={ctx.fromTimestamp}
      toTimestamp={ctx.toTimestamp}
      isLoading={ctx.isLoading}
      metricsVersion={ctx.metricsVersion}
      schedulerId={ctx.schedulerId}
      syncId={ctx.syncId}
      sync={ctx.sync}
    />
  ),
};

/** Catalog keys for the preset display metadata, resolved by the consumer. */
type HomePresetMetadataKey =
  | `homePreset.${HomeDashboardPresetId}.name`
  | `homePreset.${HomeDashboardPresetId}.description`
  | "homePreset.home-latency-table-traces.v2Name"
  | "homePreset.home-latency-table-traces.v2Description";

type HomePresetMetadata = {
  nameKey: HomePresetMetadataKey;
  descriptionKey: HomePresetMetadataKey;
  illustration: string;
};

/**
 * Display metadata for the preset picker (Add Widget dialog). `illustration`
 * chart-type illustration keys. `v2` overrides the label for a card that
 * measures something else on the v2 read path.
 */
const HOME_PRESET_METADATA: Record<
  HomeDashboardPresetId,
  HomePresetMetadata & {
    v2?: Pick<HomePresetMetadata, "nameKey" | "descriptionKey">;
  }
> = {
  "home-traces": {
    nameKey: "homePreset.home-traces.name",
    descriptionKey: "homePreset.home-traces.description",
    illustration: "HORIZONTAL_BAR",
  },
  "home-model-costs": {
    nameKey: "homePreset.home-model-costs.name",
    descriptionKey: "homePreset.home-model-costs.description",
    illustration: "PIVOT_TABLE",
  },
  "home-scores-table": {
    nameKey: "homePreset.home-scores-table.name",
    descriptionKey: "homePreset.home-scores-table.description",
    illustration: "PIVOT_TABLE",
  },
  "home-traces-obs-time-series": {
    nameKey: "homePreset.home-traces-obs-time-series.name",
    descriptionKey: "homePreset.home-traces-obs-time-series.description",
    illustration: "BAR_TIME_SERIES",
  },
  "home-model-usage": {
    nameKey: "homePreset.home-model-usage.name",
    descriptionKey: "homePreset.home-model-usage.description",
    illustration: "AREA_TIME_SERIES",
  },
  "home-users": {
    nameKey: "homePreset.home-users.name",
    descriptionKey: "homePreset.home-users.description",
    illustration: "HORIZONTAL_BAR",
  },
  "home-chart-scores": {
    nameKey: "homePreset.home-chart-scores.name",
    descriptionKey: "homePreset.home-chart-scores.description",
    illustration: "LINE_TIME_SERIES",
  },
  "home-latency-table-traces": {
    nameKey: "homePreset.home-latency-table-traces.name",
    descriptionKey: "homePreset.home-latency-table-traces.description",
    illustration: "PIVOT_TABLE",
    v2: {
      nameKey: "homePreset.home-latency-table-traces.v2Name",
      descriptionKey: "homePreset.home-latency-table-traces.v2Description",
    },
  },
  "home-latency-table-generations": {
    nameKey: "homePreset.home-latency-table-generations.name",
    descriptionKey: "homePreset.home-latency-table-generations.description",
    illustration: "PIVOT_TABLE",
  },
  "home-latency-table-observations": {
    nameKey: "homePreset.home-latency-table-observations.name",
    descriptionKey: "homePreset.home-latency-table-observations.description",
    illustration: "PIVOT_TABLE",
  },
  "home-generation-latency": {
    nameKey: "homePreset.home-generation-latency.name",
    descriptionKey: "homePreset.home-generation-latency.description",
    illustration: "LINE_TIME_SERIES",
  },
  "home-score-analytics": {
    nameKey: "homePreset.home-score-analytics.name",
    descriptionKey: "homePreset.home-score-analytics.description",
    illustration: "HISTOGRAM",
  },
};

export function getHomePresetMetadata(
  presetId: HomeDashboardPresetId,
  version: ViewVersion,
): HomePresetMetadata {
  const { v2, ...metadata } = HOME_PRESET_METADATA[presetId];
  return version === "v2" && v2 ? { ...metadata, ...v2 } : metadata;
}

export function getHomePreset(
  presetId: string,
): ((ctx: PresetWidgetContext) => ReactNode) | undefined {
  return (
    HOME_PRESETS as Record<
      string,
      ((ctx: PresetWidgetContext) => ReactNode) | undefined
    >
  )[presetId];
}
