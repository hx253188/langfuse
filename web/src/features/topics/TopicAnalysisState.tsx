import { useTranslation } from "react-i18next";
import { CircleAlert, Clock, Layers } from "@langfuse/icons";
import { type TopicExecutionStatus } from "@langfuse/shared/topics";
import { Button } from "@/src/components/design-system/Button/Button";
import { TopicsCenteredState } from "./TopicsCenteredState";
import { busy } from "./topic-run-labels";

/** A snapshot's question that has no topics yet, or won't get any. */
export function TopicAnalysisState({
  status,
  outcome,
  traceCount,
  onViewRun,
}: {
  status: TopicExecutionStatus;
  /** The question's outcome in this snapshot, once the run has reached it. */
  outcome?: string | null;
  traceCount: number;
  onViewRun: () => void;
}) {
  const { t } = useTranslation("nav");
  const state = analysisState(status, outcome, traceCount, t);
  return (
    <TopicsCenteredState
      icon={state.icon}
      title={state.title}
      body={state.body}
    >
      <Button
        text={t("View run", { defaultValue: "View run" })}
        variant="outline"
        onClick={onViewRun}
      />
    </TopicsCenteredState>
  );
}

function analysisState(
  status: TopicExecutionStatus,
  outcome: string | null | undefined,
  traceCount: number,
  t: ReturnType<typeof useTranslation<"nav">>["t"],
) {
  const icon = <Layers size="lg" color="muted" aria-hidden />;
  // A question's final outcome stands even when a later question failed the run.
  if (outcome === "insufficient_data")
    return {
      icon,
      title: t("Not enough traces in this snapshot", {
        defaultValue: "Not enough traces in this snapshot",
      }),
      body: t(
        "This question had too few summarized traces to group. Create a new snapshot with a wider filter or time range.",
        {
          defaultValue:
            "This question had too few summarized traces to group. Create a new snapshot with a wider filter or time range.",
        },
      ),
    };
  if (outcome === "no_applicable_summaries")
    return {
      icon,
      title: t("Nothing to group for this question", {
        defaultValue: "Nothing to group for this question",
      }),
      body: t("None of the traces in this snapshot applied to this question.", {
        defaultValue:
          "None of the traces in this snapshot applied to this question.",
      }),
    };
  if (outcome === "no_topics")
    return {
      icon,
      title: t("No clear topics formed", {
        defaultValue: "No clear topics formed",
      }),
      body: t(
        "These traces didn’t form clear groups. Try a larger, more varied set of traces.",
        {
          defaultValue:
            "These traces didn’t form clear groups. Try a larger, more varied set of traces.",
        },
      ),
    };
  if (outcome === "failed" || status === "failed")
    return {
      icon: <CircleAlert size="lg" color="destructive" aria-hidden />,
      title: t("This snapshot failed", {
        defaultValue: "This snapshot failed",
      }),
      body: t("Open the run for details, or create a new snapshot.", {
        defaultValue: "Open the run for details, or create a new snapshot.",
      }),
    };
  if (busy(status))
    return {
      icon: <Clock size="lg" color="muted" aria-hidden />,
      // The count is known only once the run reaches a question.
      title: traceCount
        ? t("Grouping {{count}} traces into topics", {
            defaultValue: "Grouping {{count}} traces into topics",
            count: traceCount.toLocaleString("en-US"),
          })
        : t("Grouping traces into topics", {
            defaultValue: "Grouping traces into topics",
          }),
      body:
        status === "queued"
          ? t("The snapshot is queued. Topics appear here when it finishes.", {
              defaultValue:
                "The snapshot is queued. Topics appear here when it finishes.",
            })
          : t("Topics appear here when the snapshot finishes.", {
              defaultValue: "Topics appear here when the snapshot finishes.",
            }),
    };
  return {
    icon,
    title: t("No topics in this snapshot", {
      defaultValue: "No topics in this snapshot",
    }),
    body: t("Open the run for details.", {
      defaultValue: "Open the run for details.",
    }),
  };
}
