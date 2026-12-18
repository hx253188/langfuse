import { useId, useState, type ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { type ColumnDef } from "@tanstack/react-table";
import {
  traceTranscriptFilterDefinition,
  type FilterState,
} from "@langfuse/shared";
import { TOPICS_RULE_FILTER_HINT } from "@langfuse/shared/topics";
import { ExpandToggle } from "@/src/components/design-system/ExpandToggle/ExpandToggle";
import { Table } from "@/src/components/design-system/table/Table";
import { env } from "@/src/env.mjs";
import { FilterModeToggle } from "@/src/features/evals/v2/components/Evaluators/Testing/components/SampleObservationSelectorBase/components/FilterModeToggle";
import { ObservationFilterBuilder } from "@/src/features/evals/v2/components/Evaluators/Testing/components/SampleObservationSelectorBase/components/ObservationFilterBuilder/ObservationFilterBuilder";
import { SectionHeader } from "@/src/features/evals/v2/components/Evaluators/Testing/components/SectionHeader/SectionHeader";
import { EventsSearchBarRow } from "@/src/features/search-bar/components/EventsSearchBarRow";
import { compactNumberFormatter } from "@/src/utils/numbers";
import { TopicInlineSelect } from "./TopicInlineSelect";
import {
  topicsFilterQueryOnlyColumnIds,
  topicsFilterRegistry,
  type TopicTraceFilterModel,
  type TopicTracePreview,
  type TopicTracePreviewRow,
} from "./useTopicTraceFilter";

const matchingTraceColumns = (
  t: ReturnType<typeof useTranslation<"nav">>["t"],
): ColumnDef<TopicTracePreviewRow>[] => [
  {
    accessorKey: "name",
    header: t("traceNameColumn", { defaultValue: "Trace name" }),
    size: 320,
    // One-line rows; the row itself opens the trace.
    cell: ({ row }) => {
      const label = row.original.name ?? row.original.id;
      return (
        <span className="block truncate text-sm" title={label}>
          {label}
        </span>
      );
    },
  },
  {
    accessorKey: "timestamp",
    header: t("startTimeColumn", { defaultValue: "Start time" }),
    size: 176,
    cell: ({ row }) => new Date(row.original.timestamp).toLocaleString(),
  },
  {
    accessorKey: "environment",
    header: t("environmentColumn", { defaultValue: "Environment" }),
    size: 128,
  },
];

const MATCH_RULE =
  "A trace matches when one of its observations meets every filter.";

/** Copy that differs between a map (matched at ingestion) and a snapshot (past traces). */
const COPY = {
  live: {
    descriptionKey: "topicFilterLiveDescription",
    description:
      "Topics runs on trace-level. If this project traces several agents or AI applications, filter to one so the topic maps are specific to your use case. Add a map for each.",
    tooltip: `${MATCH_RULE} ${TOPICS_RULE_FILTER_HINT}`,
  },
  snapshot: {
    descriptionKey: "topicFilterSnapshotDescription",
    description:
      "Topics runs on trace-level. If this project traces several agents or AI applications, filter to one so the topic map is specific to your use case.",
    tooltip: `${MATCH_RULE} Filters take trace, session, user, tags, metadata, observation and experiment fields with positive operators. Scores, cost, latency and 'is not' filters aren't supported.`,
  },
} as const;

type TopicTraceFilterSectionProps = {
  projectId: string;
  filters: FilterState;
  onFiltersChange: (filters: FilterState) => void;
  model: TopicTraceFilterModel;
  /** A map matches new traces at ingestion; a snapshot reads past traces. */
  kind?: keyof typeof COPY;
  /** Overrides the kind's description; null hides the line under the title. */
  description?: string | null;
  /** Window the match count covers. */
  days?: number;
  /** Makes the window an inline choice in the match line. */
  onDaysChange?: (days: number) => void;
};

/** A map's trace filter (setup, New map, New snapshot, Edit map), with the traces it matches. */
export function TopicTraceFilterSection({
  projectId,
  filters,
  onFiltersChange,
  model,
  kind = "live",
  description,
  days = 7,
  onDaysChange,
}: TopicTraceFilterSectionProps) {
  // The count is enough to judge a filter; the rows show on request.
  const { t } = useTranslation("nav");
  const [previewOpen, setPreviewOpen] = useState(false);
  const previewId = useId();
  const resolvedDescription =
    description ??
    t(COPY[kind].descriptionKey, {
      defaultValue: COPY[kind].description,
    });
  return (
    <div className="ph-no-capture flex flex-col gap-6">
      <section className="flex flex-col gap-2">
        {resolvedDescription ? (
          <SectionHeader
            title={t("filterTraces", { defaultValue: "Filter traces" })}
            meta={null}
            description={resolvedDescription}
            tooltip={COPY[kind].tooltip}
            trailing={
              <FilterModeToggle mode={model.mode} onChange={model.changeMode} />
            }
            trailingLayout="wrap"
          />
        ) : (
          <div className="flex items-center justify-between gap-2">
            <SectionHeader
              title={t("filterTraces", { defaultValue: "Filter traces" })}
              meta={null}
              description={null}
              tooltip={COPY[kind].tooltip}
              trailing={null}
            />
            <FilterModeToggle mode={model.mode} onChange={model.changeMode} />
          </div>
        )}
        {model.mode === "query" ? (
          <EventsSearchBarRow
            projectId={projectId}
            tableName="topics-setup-trace-filter"
            store={model.search.store}
            commit={model.search.commit}
            hiddenFilters={model.search.hiddenFilters}
            observed={model.observed}
            erroredColumns={model.erroredColumns}
            onRequestColumns={model.requestColumns}
            registry={topicsFilterRegistry}
            onApplyFilters={model.search.applyFilters}
            spacing="flush"
          />
        ) : (
          <>
            <ObservationFilterBuilder
              columns={model.builderColumns}
              filterState={filters}
              onChange={onFiltersChange}
              queryOnlyColumnIds={topicsFilterQueryOnlyColumnIds}
              operators={traceTranscriptFilterDefinition.operators}
            />
            {model.error ? (
              <p className="text-destructive text-xs">{model.error}</p>
            ) : null}
          </>
        )}
      </section>
      <section className="flex min-h-0 flex-col gap-2">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
          <MatchSummary
            preview={model.preview}
            days={
              onDaysChange ? (
                <TopicInlineSelect
                  label={t("timeRange", { defaultValue: "Time range" })}
                  value={String(days)}
                  options={[7, 14].map((option) => ({
                    value: String(option),
                    label: t("daysUnit", {
                      defaultValue: "{{count}} days",
                      count: option,
                    }),
                  }))}
                  onChange={(next) => onDaysChange(Number(next))}
                />
              ) : (
                t("daysUnit", {
                  defaultValue: "{{count}} days",
                  count: days,
                })
              )
            }
          />
          <span aria-hidden className="text-muted-foreground text-sm">
            ·
          </span>
          <ExpandToggle
            expanded={previewOpen}
            onExpandedChange={setPreviewOpen}
            label={t("previewTraces", { defaultValue: "Preview traces" })}
            expandedLabel={t("hideTraces", { defaultValue: "Hide traces" })}
            variant="icon"
            iconPosition="right"
            size="sm"
            controls={previewId}
          />
        </div>
        {previewOpen ? (
          <div
            id={previewId}
            className="flex max-h-48 min-h-0 min-w-0 flex-col overflow-hidden rounded-md border"
          >
            <Table
              tableName="Topics setup matching traces"
              rowHeight="s"
              topBorder={false}
              columns={matchingTraceColumns(t)}
              data={tableData(model.preview)}
              onRowClick={(trace) => openTrace(projectId, trace.id)}
              noResultsMessage={
                model.preview.status === "invalid"
                  ? t("fixFilterToPreview", {
                      defaultValue:
                        "Fix the filter to preview matching traces.",
                    })
                  : t("noTracesMatchFilters", {
                      defaultValue:
                        "No traces in the last {{count}} days match these filters.",
                      count: days,
                    })
              }
            />
          </div>
        ) : null}
      </section>
    </div>
  );
}

/** Grey text before the toggle: the match count, or why there is none. */
function MatchSummary({
  preview,
  days,
}: {
  preview: TopicTracePreview;
  days: ReactNode;
}) {
  const { t } = useTranslation("nav");
  if (preview.status === "error")
    return <span className="text-destructive text-sm">{preview.message}</span>;
  if (preview.status === "invalid")
    return (
      <span className="text-muted-foreground text-sm">
        {t("fixFilterToCount", {
          defaultValue: "Fix the filter to count matching traces.",
        })}
      </span>
    );
  if (preview.status !== "ready")
    return (
      <span className="text-muted-foreground text-sm">
        {t("countingTraces", { defaultValue: "Counting traces…" })}
      </span>
    );
  const unit =
    preview.count === 1
      ? t("traceOne", { defaultValue: "trace" })
      : t("tracesPlural", { defaultValue: "traces" });
  return (
    <span className="text-muted-foreground text-sm">
      {t("matchingTracesInLast", {
        defaultValue: "~{{count}} matching {{unit}} in the last {{days}}",
        count: compactNumberFormatter(preview.count),
        unit,
        days,
      })}
    </span>
  );
}

function tableData(preview: TopicTracePreview) {
  if (preview.status === "error")
    return { status: "error" as const, error: preview.message };
  if (preview.status === "loading") return { status: "loading" as const };
  // An invalid filter has nothing to preview; the empty state says why.
  const data = preview.status === "ready" ? preview.traces : [];
  return { status: "success" as const, data };
}

const tracePath = (projectId: string, traceId: string) =>
  `/project/${projectId}/traces/${encodeURIComponent(traceId)}`;

function openTrace(projectId: string, traceId: string) {
  window.open(
    `${env.NEXT_PUBLIC_BASE_PATH ?? ""}${tracePath(projectId, traceId)}`,
    "_blank",
    "noopener,noreferrer",
  );
}
