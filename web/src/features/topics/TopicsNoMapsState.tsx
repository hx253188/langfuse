import { useTranslation } from "react-i18next";
import { CalendarRange, Plus, Radio } from "@langfuse/icons";
import { Button } from "@/src/components/design-system/Button/Button";
import { type TopicsActions } from "./prepare-topics-actions";
import { TopicsCenteredState } from "./TopicsCenteredState";

/** Shown once every map is deleted; the facets and summaries left behind seed the next map. */
export function TopicsNoMapsState({ actions }: { actions: TopicsActions }) {
  const { t } = useTranslation("nav");
  const { newMap, newSnapshot } = actions;
  // Touch screens never show a tooltip, so a disabled entry point spells out why.
  const reasons = [
    ...new Set(
      [newMap, newSnapshot].flatMap((entry) => entry?.disabledReason ?? []),
    ),
  ];
  return (
    <TopicsCenteredState
      icon={<Radio size="lg" color="muted" aria-hidden />}
      title={t("noTopicMaps", { defaultValue: "No topic maps" })}
      body={t("noTopicMapsBody", {
        defaultValue:
          "Create a live map to group your traces into topics. It starts from your facets and stored trace summaries.",
      })}
    >
      <div className="flex flex-col items-center gap-2">
        <div className="flex flex-wrap justify-center gap-2">
          {newMap && (
            <Button
              text={t("newLiveMap", { defaultValue: "New live map" })}
              icon={Plus}
              disabled={Boolean(newMap.disabledReason)}
              onClick={newMap.onSelect}
            />
          )}
          {newSnapshot && (
            <Button
              text={t("newSnapshot", { defaultValue: "New snapshot" })}
              icon={CalendarRange}
              variant="outline"
              disabled={Boolean(newSnapshot.disabledReason)}
              onClick={newSnapshot.onSelect}
            />
          )}
        </div>
        {reasons.map((reason) => (
          <p key={reason} className="text-muted-foreground text-xs">
            {reason}
          </p>
        ))}
      </div>
    </TopicsCenteredState>
  );
}
