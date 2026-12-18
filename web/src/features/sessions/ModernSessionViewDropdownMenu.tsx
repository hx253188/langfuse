import { useTranslation } from "react-i18next";
import { type TableViewPresetState } from "@langfuse/shared";
import { Check, Filter, Settings2 } from "@langfuse/icons";

import { SESSION_DETAIL_SYSTEM_PRESETS } from "@/src/features/sessions/session-detail-presets";
import {
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuItemWithSecondaryAction,
  DropdownMenuLabel,
  DropdownMenuSeparator,
} from "@/src/components/ui/dropdown-menu";

export type ModernSessionViewDropdownMenuControls = {
  matchingSystemPresetId: string | undefined;
  matchingSavedViewId: string | undefined;
  savedViews: Array<TableViewPresetState & { id: string; name: string }>;
  onApplyPreset: (
    preset: (typeof SESSION_DETAIL_SYSTEM_PRESETS)[number],
  ) => void;
  onApplySavedView: (
    view: TableViewPresetState & { id: string; name: string },
  ) => void;
  onManageViews: () => void;
  onOpenFilterDialog: () => void;
};

export function ModernSessionViewDropdownMenu({
  controls,
}: {
  controls: ModernSessionViewDropdownMenuControls;
}) {
  const { t } = useTranslation("sessions");
  return (
    <DropdownMenuContent align="end" className="w-72">
      <DropdownMenuLabel>
        {t("views.systemPresets", { defaultValue: "System Presets" })}
      </DropdownMenuLabel>
      {SESSION_DETAIL_SYSTEM_PRESETS.filter(
        (preset) => preset.filters.length > 0,
      ).map((preset) => (
        <DropdownMenuItemWithSecondaryAction
          key={preset.id}
          title={preset.name}
          onClick={() => controls.onApplyPreset(preset)}
          // TODO: We are abusing the `secondaryAction` prop here to show a checkmark for the selected preset. This is not ideal, but it works for now. We should consider adding a `selected` prop to `DropdownMenuItemWithSecondaryAction` in the future.
          secondaryAction={
            controls.matchingSystemPresetId === preset.id
              ? {
                  icon: Check,
                  ariaLabel: t("views.selected", {
                    defaultValue: "{{name}} selected",
                    name: preset.name,
                  }),
                  onClick: () => controls.onApplyPreset(preset),
                }
              : undefined
          }
        />
      ))}
      <DropdownMenuSeparator />
      <DropdownMenuLabel>
        {t("views.savedViews", { defaultValue: "Saved Views" })}
      </DropdownMenuLabel>
      {controls.savedViews.map((view) => (
        <DropdownMenuItemWithSecondaryAction
          key={view.id}
          noCapture
          title={view.name}
          onClick={() => controls.onApplySavedView(view)}
          secondaryAction={
            controls.matchingSavedViewId === view.id
              ? {
                  icon: Check,
                  ariaLabel: t("views.selected", {
                    defaultValue: "{{name}} selected",
                    name: view.name,
                  }),
                  onClick: () => controls.onApplySavedView(view),
                }
              : undefined
          }
        />
      ))}
      {controls.savedViews.length === 0 ? (
        <DropdownMenuItem disabled>
          {t("views.noSavedViews", { defaultValue: "No saved views" })}
        </DropdownMenuItem>
      ) : null}
      <DropdownMenuSeparator />
      <DropdownMenuItemWithSecondaryAction
        title={t("views.manageViews", { defaultValue: "Manage Views" })}
        icon={Settings2}
        onClick={controls.onManageViews}
      />
      <DropdownMenuSeparator />
      <DropdownMenuItemWithSecondaryAction
        title={t("views.applyCustomFilter", {
          defaultValue: "Apply custom filter",
        })}
        icon={Filter}
        onClick={controls.onOpenFilterDialog}
      />
    </DropdownMenuContent>
  );
}
