import { useGatewayTranslation } from "@/src/features/ai-gateway/hooks/useGatewayTranslation";
import { useMemo } from "react";
import type { FilterState } from "@langfuse/shared";
import { MAX_TIME_SERIES_BREAKDOWN_VALUES } from "@langfuse/shared/query";

import { GatewayAnalyticsWidgetCard } from "@/src/features/ai-gateway/components/GatewayAnalyticsPage/components/GatewayAnalyticsWidgetCard/GatewayAnalyticsWidgetCard";
import { GATEWAY_COST_OVER_TIME_WIDGET } from "@/src/features/ai-gateway/components/GatewayAnalyticsPage/constants/gatewayAnalyticsWidgets";
import type { GatewayAnalyticsFetchQuery } from "@/src/features/ai-gateway/components/GatewayAnalyticsPage/hooks/useGatewayAnalyticsFetchQuery";
import {
  GATEWAY_SPEND_INTERVALS,
  type GatewaySpendInterval,
} from "@/src/features/ai-gateway/components/GatewayBudgetsPage/constants/gatewaySpendIntervals";
import {
  GATEWAY_SPEND_TABS,
  type GatewaySpendTab,
} from "@/src/features/ai-gateway/components/GatewayBudgetsPage/constants/gatewaySpendTabs";
import { toGatewaySpendFilters } from "@/src/features/ai-gateway/components/GatewayBudgetsPage/fns/toGatewaySpendFilters";
import type { GatewaySpendSelection } from "@/src/features/ai-gateway/components/GatewayBudgetsPage/hooks/useGatewaySpendSelection";

type GatewaySpendChartProps = {
  fetchQuery: GatewayAnalyticsFetchQuery;
  groupFetchQuery: GatewayAnalyticsFetchQuery;
  timeRange: { from: Date; to: Date };
  interval: GatewaySpendInterval;
  onIntervalChange: (interval: GatewaySpendInterval) => void;
  tab: GatewaySpendTab;
  /** A few selected keys, users, or groups are broken down one series each. */
  selection: GatewaySpendSelection;
  /** What the filter shows: the selected rows, or one tag for all matching ones. */
  tags: { value: string; label: string }[];
  onRemoveTag: (value: string) => void;
};

const SPEND_WIDGET_BASE = {
  ...GATEWAY_COST_OVER_TIME_WIDGET,
  name: "Spend",
};

const ALL_USER_SPEND_FILTERS: FilterState = [
  {
    column: "aiGatewayKeyOwnerUserId",
    operator: "is not null",
    value: "",
    type: "null",
  },
];

export function GatewaySpendChart({
  fetchQuery,
  groupFetchQuery,
  timeRange,
  interval,
  onIntervalChange,
  tab,
  selection,
  tags,
  onRemoveTag,
}: GatewaySpendChartProps) {
  const { t } = useGatewayTranslation();
  const spendWidget = useMemo(
    () => ({
      ...SPEND_WIDGET_BASE,
      description: t("spendChartDescription", {
        defaultValue: "Select rows below to see their spend.",
      }),
    }),
    [t],
  );
  const filterLabels = {
    users: t("spendChartSelectedUsers", { defaultValue: "Selected users" }),
    groups: t("spendChartSelectedGroups", { defaultValue: "Selected groups" }),
    apiKeys: t("spendChartSelectedKeys", { defaultValue: "Selected keys" }),
  } as const satisfies Record<GatewaySpendTab, string>;
  const { widget, filters, labels, useGroupQuery } = useMemo(() => {
    if (selection.status === "none") {
      return {
        widget: spendWidget,
        filters: [],
        labels: undefined,
        useGroupQuery: false,
      };
    }
    const subjects = selection.status === "selected" ? selection.subjects : [];
    const exceedsBreakdownCap =
      subjects.length > MAX_TIME_SERIES_BREAKDOWN_VALUES;
    // Beyond 10 groups, fall back to combined user-attributed gateway spend via
    // executeAnalyticsQuery so group queries stay strictly bounded.
    if (tab === "groups" && exceedsBreakdownCap) {
      return {
        widget: spendWidget,
        filters: ALL_USER_SPEND_FILTERS,
        labels: undefined,
        useGroupQuery: false,
      };
    }
    const filters = toGatewaySpendFilters(
      tab,
      subjects.map(({ value }) => value),
    );
    // Beyond this many series, show their combined total.
    if (
      selection.status !== "selected" ||
      subjects.length === 0 ||
      exceedsBreakdownCap
    ) {
      return {
        widget: spendWidget,
        filters,
        labels: undefined,
        useGroupQuery: tab === "groups",
      };
    }
    const column = GATEWAY_SPEND_TABS[tab].column;
    return {
      // One series per selected key, user, or group, named like its row.
      widget: {
        ...spendWidget,
        id: `${spendWidget.id}-by-${tab}`,
        dimensions: [{ field: column }],
      },
      filters,
      labels: new Map(subjects.map(({ value, label }) => [value, label])),
      useGroupQuery: tab === "groups",
    };
  }, [selection, tab, spendWidget]);

  const activeFetchQuery = useGroupQuery ? groupFetchQuery : fetchQuery;

  const handleIntervalChange = (value: string) => {
    const option = GATEWAY_SPEND_INTERVALS.find(
      (candidate) => candidate.value === value,
    );
    if (option) onIntervalChange(option.value);
  };

  return (
    <GatewayAnalyticsWidgetCard
      fetchQuery={activeFetchQuery}
      widget={widget}
      timeRange={timeRange}
      filters={filters}
      granularity={interval}
      dimensionLabelMap={labels}
      isWaitingForLabels={selection.status === "loading"}
      displayError={
        selection.status === "error"
          ? {
              message:
                "The selected keys, users, or groups could not be loaded.",
              onRetry: selection.onRetry,
            }
          : undefined
      }
      filter={{
        label: filterLabels[tab],
        items: tags,
        onRemove: onRemoveTag,
      }}
      tabs={{
        value: interval,
        options: [...GATEWAY_SPEND_INTERVALS],
        onValueChange: handleIntervalChange,
        variant: "toggle",
      }}
    />
  );
}
