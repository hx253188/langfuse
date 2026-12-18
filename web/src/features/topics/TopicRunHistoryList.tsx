import { TopicsCenteredState } from "./TopicsCenteredState";
import { format, isToday, isYesterday } from "date-fns";
import { CircleAlert, History } from "@langfuse/icons";
import { Button } from "@/src/components/design-system/Button/Button";
import { Tooltip } from "@/src/components/design-system/Tooltip/Tooltip";
import { StatusBadge } from "@/src/components/ui/StatusBadge/StatusBadge";
import {
  executionBadgeTypes,
  formatTopicRunCost,
  runLabel,
  executionLabel,
  estimatedTopicCostKey,
  estimatedTopicCostLabel,
  type TopicRunWithCost as Run,
} from "./topic-run-labels";
import { useTranslation } from "react-i18next";
import { TopicsErrorMessage } from "./TopicsErrorMessage";

type TopicRunHistoryListProps = {
  executions: Run[];
  errorMessage?: string;
  onOpen: (executionId: string) => void;
  onRetry: () => void;
};

function formatCount(count: number) {
  return count.toLocaleString("en-US");
}

function plural(count: number) {
  return count === 1 ? "trace" : "traces";
}

function traceCount(run: Run) {
  return Math.max(0, ...run.facets.map((facet) => facet.counts.requested));
}

function dayLabel(
  date: Date,
  now: Date,
  t: ReturnType<typeof useTranslation<"nav">>["t"],
) {
  if (isToday(date)) return t("today", { defaultValue: "Today" });
  if (isYesterday(date)) return t("yesterday", { defaultValue: "Yesterday" });
  return format(
    date,
    date.getFullYear() === now.getFullYear() ? "MMM d" : "MMM d, yyyy",
  );
}

function groupByDay(
  runs: Run[],
  t: ReturnType<typeof useTranslation<"nav">>["t"],
) {
  const now = new Date();
  const groups: { label: string; runs: Run[] }[] = [];
  for (const run of runs) {
    const label = dayLabel(new Date(run.createdAt), now, t);
    const last = groups.at(-1);
    if (last?.label === label) last.runs.push(run);
    else groups.push({ label, runs: [run] });
  }
  return groups;
}

function problemReason(
  run: Run,
  t: ReturnType<typeof useTranslation<"nav">>["t"],
) {
  const failed = Math.max(0, ...run.facets.map((f) => f.counts.failed));
  if (failed > 0)
    return t("tracesFailed", {
      defaultValue: "{{count}} {{unit}} failed",
      count: formatCount(failed),
      unit: plural(failed),
    });
  const skipped = Math.max(
    0,
    ...run.facets.map((f) => f.counts.insufficientInput),
  );
  if (skipped > 0)
    return t("tracesSkippedNotEnoughInput", {
      defaultValue: "{{count}} {{unit}} skipped: not enough input",
      count: formatCount(skipped),
      unit: plural(skipped),
    });
  return run.error ?? run.facets.find((f) => f.error)?.error ?? null;
}

/** Live runs only: StatusBadge draws a dot for running and queued, not for finished runs. */
function StatusDot({ status }: { status: Run["status"] }) {
  const { t } = useTranslation("nav");
  const label = executionLabel(status, t);
  return (
    <Tooltip label={label} hoverableContent={false}>
      {({ getTriggerProps }) => (
        <span
          {...getTriggerProps()}
          role="img"
          aria-label={label}
          className="inline-flex shrink-0"
        >
          <StatusBadge
            type={executionBadgeTypes[status]}
            variant="transparent"
            showText={false}
          />
        </span>
      )}
    </Tooltip>
  );
}

function ActiveRun({
  run,
  onOpen,
}: {
  run: Run;
  onOpen: (id: string) => void;
}) {
  const { t } = useTranslation("nav");
  const total = traceCount(run);
  const processed = Math.min(
    total,
    ...run.facets.map((facet) => facet.counts.complete),
  );
  // A snapshot shows a bar only while it summarizes its traces.
  const showProgress = run.phase === "summarizing" && total > 0;
  return (
    <div
      role="status"
      className="bg-muted/40 flex flex-col gap-2 border-b px-4 py-3.5"
    >
      <button
        type="button"
        onClick={() => onOpen(run.id)}
        className="flex items-center justify-between gap-3 text-left hover:underline"
      >
        <span className="flex min-w-0 items-center gap-2 text-sm font-bold">
          <StatusDot status={run.status} />
          <span className="truncate" title={runLabel(run.input, t)}>
            {runLabel(run.input, t)}
          </span>
        </span>
        <span className="text-muted-foreground font-mono text-xs">
          {format(new Date(run.createdAt), "HH:mm")}
        </span>
      </button>
      {showProgress && (
        <div className="bg-muted h-1.5 overflow-hidden rounded-sm">
          <div
            className="bg-foreground h-full rounded-sm"
            style={{ width: `${(processed / total) * 100}%` }}
          />
        </div>
      )}
      {showProgress && (
        <div className="flex justify-end text-xs">
          <span className="font-mono">
            {formatCount(processed)} / {formatCount(total)}
          </span>
        </div>
      )}
      <div className="flex items-center justify-between gap-2.5 text-xs">
        <span className="text-muted-foreground">
          {t(estimatedTopicCostKey, { defaultValue: estimatedTopicCostLabel })}
        </span>
        <span className="font-mono">
          {formatTopicRunCost(run.costBreakdown, t)}
        </span>
      </div>
    </div>
  );
}

function RunRow({ run, onOpen }: { run: Run; onOpen: (id: string) => void }) {
  const { t } = useTranslation("nav");
  const name = runLabel(run.input, t);
  const problem =
    run.status === "failed" || run.status === "completed_with_errors"
      ? problemReason(run, t)
      : null;
  return (
    <button
      type="button"
      onClick={() => onOpen(run.id)}
      className="hover:bg-muted flex w-full items-start gap-2.5 rounded-md px-2 py-1.5 text-left"
    >
      <span className="text-muted-foreground w-11 shrink-0 pt-0.5 font-mono text-xs">
        {format(new Date(run.createdAt), "HH:mm")}
      </span>
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="truncate text-sm" title={name}>
          {name}
        </span>
        <span className="text-muted-foreground text-xs">
          {t(estimatedTopicCostKey, { defaultValue: estimatedTopicCostLabel })}{" "}
          <span className="whitespace-nowrap">
            {formatTopicRunCost(run.costBreakdown, t)}
          </span>
        </span>
        {problem && (
          <span className="text-foreground-secondary text-xs">{problem}</span>
        )}
      </span>
      <span className="shrink-0">
        <StatusBadge type={executionBadgeTypes[run.status]} showText={false}>
          {executionLabel(run.status, t)}
        </StatusBadge>
      </span>
    </button>
  );
}

function Empty() {
  const { t } = useTranslation("nav");
  return (
    <TopicsCenteredState
      icon={<History size="lg" color="muted" />}
      title={t("noRunsYet", { defaultValue: "No runs yet" })}
      body={t("noRunsYetBody", {
        defaultValue: "Runs show up here as Topics processes your traces.",
      })}
    />
  );
}

function LoadError({
  message,
  onRetry,
}: {
  message: string;
  onRetry: () => void;
}) {
  const { t } = useTranslation("nav");
  return (
    <TopicsCenteredState
      icon={<CircleAlert size="lg" color="destructive" />}
      title={t("loadRunHistoryFailed", {
        defaultValue: "Couldn’t load run history",
      })}
      body={message}
    >
      <Button
        text={t("tryAgain", { defaultValue: "Try again" })}
        variant="secondary"
        size="sm"
        onClick={onRetry}
      />
    </TopicsCenteredState>
  );
}

export function TopicRunHistoryList({
  executions,
  errorMessage,
  onOpen,
  onRetry,
}: TopicRunHistoryListProps) {
  const { t } = useTranslation("nav");
  if (errorMessage && executions.length === 0) {
    return <LoadError message={errorMessage} onRetry={onRetry} />;
  }
  if (executions.length === 0) return <Empty />;
  const runs = [...executions].sort(
    (a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt),
  );
  const active = runs.find((run) => run.status === "running") ?? null;
  const past = runs.filter((run) => run !== active);
  return (
    <div className="flex flex-col">
      {errorMessage && (
        <div className="px-4 pt-4">
          <TopicsErrorMessage message={errorMessage} />
        </div>
      )}
      {active && <ActiveRun run={active} onOpen={onOpen} />}
      {groupByDay(past, t).map((group) => (
        <section key={group.runs[0].id} className="px-2 pt-2.5 pb-1">
          <h3 className="text-muted-foreground px-2 text-xs font-bold">
            {group.label}
          </h3>
          {group.runs.map((run) => (
            <RunRow key={run.id} run={run} onOpen={onOpen} />
          ))}
        </section>
      ))}
    </div>
  );
}
