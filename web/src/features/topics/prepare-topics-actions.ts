import { type TFunction } from "i18next";
import { type TopicRuleMap } from "./topic-maps";
import {
  CalendarRange,
  Eye,
  History,
  Plus,
  RefreshCw,
  Settings,
  Trash2,
  type IconComponent,
} from "@langfuse/icons";

export type AutomaticProcessingState =
  | { status: "unconfigured" }
  | { status: "off" }
  | { status: "on" }
  | { status: "paused"; shortLabel: string };

type TopicAction = {
  id: "new-map" | "new-snapshot" | "configure" | "history" | "refresh-map";
  label: string;
  icon: IconComponent;
  onSelect: () => void;
  disabledReason?: string;
  badge?: string;
};

export function getNoWriteAccess(t: TFunction<"nav">) {
  return t("topicsNoWriteAccess", {
    defaultValue: "You need permission to edit Topics.",
  });
}

function createDisabledReason(
  state: AutomaticProcessingState,
  kind: "live maps" | "snapshots",
  t: TFunction<"nav">,
) {
  if (state.status === "unconfigured")
    return t("topicsSetupFirst", { defaultValue: "Set up Topics first." });
  if (state.status === "paused")
    return t("topicsPaused", { defaultValue: "Topics is paused." });
  if (state.status === "off")
    return t("topicsTurnOnToCreate", {
      defaultValue: "Turn on Topics in Settings to create {{kind}}.",
      kind,
    });
  return undefined;
}

const minutesUntil = (ms: number) => Math.max(1, Math.ceil(ms / 60_000));

/** Why the selected map can't be refreshed now; undefined when it can. */
export function refreshMapDisabledReason({
  canWrite,
  state,
  rule,
  setupActive,
  now,
  t,
}: {
  canWrite: boolean;
  state: AutomaticProcessingState;
  rule: Pick<TopicRuleMap, "enabled" | "refresh">;
  setupActive: boolean;
  now: number;
  t: TFunction<"nav">;
}) {
  if (!canWrite) return getNoWriteAccess(t);
  if (state.status === "paused")
    return t("topicsPaused", { defaultValue: "Topics is paused." });
  if (state.status !== "on")
    return t("topicsTurnOnToRefresh", {
      defaultValue: "Turn on Topics in Settings to refresh this map.",
    });
  if (rule.enabled === false)
    return t("topicsTurnOnLiveUpdates", {
      defaultValue: "Turn on live updates to refresh this map.",
    });
  if (setupActive)
    return t("topicsFirstBuildRunning", {
      defaultValue: "This map's first topics are still being built.",
    });
  if (rule.refresh.running)
    return t("topicsRefreshRunning", {
      defaultValue: "This map is being refreshed.",
    });
  const availableAt = rule.refresh.availableAt
    ? Date.parse(rule.refresh.availableAt)
    : 0;
  if (availableAt > now)
    return t("topicsRefreshedRecently", {
      defaultValue: "Refreshed recently. Available again in {{minutes}} min.",
      minutes: minutesUntil(availableAt - now),
    });
  return undefined;
}

/**
 * One action policy for the Edit map button, the map picker and both
 * overflow-menu presentations. Creating and refreshing maps live in the map
 * picker, so the overflow menu keeps page-wide actions; it offers creating
 * only while the picker is hidden, e.g. during onboarding.
 */
export function prepareTopicsActions({
  automaticProcessing,
  canWrite,
  configureAvailable,
  onConfigure,
  onHistory,
  onNewMap,
  onNewSnapshot,
  mapDisabledReason,
  onEditRun,
  onRefreshSelected,
  onDeleteSelected,
  refreshMap,
  mapPickerShown,
  showUnassigned,
  onShowUnassignedChange,
  onGiveFeedback,
  t,
}: {
  automaticProcessing: { state: AutomaticProcessingState; saving: boolean };
  canWrite: boolean;
  configureAvailable: boolean;
  onConfigure: () => void;
  onHistory: () => void;
  /** Opens New map and New snapshot; disabled without write access. */
  onNewMap?: () => void;
  onNewSnapshot?: () => void;
  /** Why no further map can be created, e.g. the project's limit. */
  mapDisabledReason?: string;
  /** Opens the selected map's settings; absent for snapshots. */
  onEditRun?: () => void;
  /** Refreshes the currently selected live map from the page header menu. */
  onRefreshSelected?: { onSelect: () => void; disabledReason?: string };
  /** Deletes the currently selected live map or snapshot from the page header menu. */
  onDeleteSelected?: { label: string; onSelect: () => void };
  /** Refreshes a live map, e.g. the one the map picker previews. */
  refreshMap?: (rule: TopicRuleMap) => {
    onSelect: () => void;
    disabledReason?: string;
  };
  /** The map picker, which carries New map and New snapshot, is on screen. */
  mapPickerShown: boolean;
  showUnassigned: boolean;
  onShowUnassignedChange: (show: boolean) => void;
  /** Opens the support form as Topics feedback. */
  onGiveFeedback?: () => void;
  t: TFunction<"nav">;
}) {
  const { state } = automaticProcessing;
  const editDisabledReason = canWrite ? undefined : getNoWriteAccess(t);
  const menu: TopicAction[] = [
    {
      id: "history",
      label: t("topicsMenuHistory", { defaultValue: "History" }),
      icon: History,
      onSelect: onHistory,
    },
    {
      id: "configure",
      label: t("topicsMenuSettings", { defaultValue: "Settings" }),
      icon: Settings,
      disabledReason: configureAvailable
        ? undefined
        : t("topicsSettingsLoading", {
            defaultValue: "Topics settings are still loading.",
          }),
      onSelect: onConfigure,
    },
    ...(onRefreshSelected
      ? [
          {
            id: "refresh-map" as const,
            label: t("topicsMenuRefreshMap", { defaultValue: "Refresh map" }),
            icon: RefreshCw,
            disabledReason: onRefreshSelected.disabledReason,
            onSelect: onRefreshSelected.onSelect,
          },
        ]
      : []),
  ];
  const display = {
    id: "show-unassigned",
    label: t("topicsShowUnassigned", { defaultValue: "Show unassigned" }),
    icon: Eye,
    checked: showUnassigned,
    onCheckedChange: onShowUnassignedChange,
  } as const;
  const newMap = onNewMap
    ? {
        onSelect: onNewMap,
        disabledReason: !canWrite
          ? getNoWriteAccess(t)
          : (createDisabledReason(state, "live maps", t) ?? mapDisabledReason),
      }
    : null;
  const newSnapshot = onNewSnapshot
    ? {
        onSelect: onNewSnapshot,
        disabledReason: !canWrite
          ? getNoWriteAccess(t)
          : createDisabledReason(state, "snapshots", t),
      }
    : null;
  if (!mapPickerShown) {
    const create: TopicAction[] = [];
    if (newMap)
      create.push({
        id: "new-map",
        label: t("topicsNewLiveMap", { defaultValue: "New live map" }),
        icon: Plus,
        ...newMap,
      });
    if (newSnapshot)
      create.push({
        id: "new-snapshot",
        label: t("topicsNewSnapshot", { defaultValue: "New snapshot" }),
        icon: CalendarRange,
        ...newSnapshot,
      });
    menu.unshift(...create);
  }
  const editRun = onEditRun
    ? { onSelect: onEditRun, disabledReason: editDisabledReason }
    : null;
  const deleteSelected = onDeleteSelected
    ? {
        id: "delete-selected" as const,
        label: onDeleteSelected.label,
        icon: Trash2,
        onSelect: onDeleteSelected.onSelect,
        disabledReason: editDisabledReason,
      }
    : null;
  return {
    editRun,
    deleteSelected,
    newMap,
    newSnapshot,
    refreshMap: refreshMap ?? null,
    menu,
    display,
    giveFeedback: onGiveFeedback ?? null,
  };
}

export type TopicsActions = ReturnType<typeof prepareTopicsActions>;
