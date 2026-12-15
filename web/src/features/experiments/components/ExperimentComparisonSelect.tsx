import { type ComponentProps, useState } from "react";
import { useTranslation } from "react-i18next";
import { ControlledMultiSelectTagInput } from "@/src/components/design-system/fields/ControlledMultiSelectTagInput/ControlledMultiSelectTagInput";
import { MAX_SELECTED_EXPERIMENTS } from "@/src/features/experiments/constants/comparison";

type TagInputProps = ComponentProps<
  typeof ControlledMultiSelectTagInput<string>
>;

type ExperimentComparisonSelectProps = Pick<
  TagInputProps,
  "value" | "onValueChange"
> & {
  onAfterOpenChange?: (open: boolean) => void;
  groups: NonNullable<TagInputProps["groups"]>;
  searchQuery: string;
  onSearchChange: (query: string) => void;
  isLoading: boolean;
  selectionLimitReached: boolean;
};

export function ExperimentComparisonSelect({
  groups,
  searchQuery,
  onSearchChange,
  isLoading,
  selectionLimitReached,
  onAfterOpenChange,
  ...selection
}: ExperimentComparisonSelectProps) {
  const { t } = useTranslation("experiments");
  const [open, setOpen] = useState(false);
  return (
    <ControlledMultiSelectTagInput
      {...selection}
      openState={{
        open,
        onOpenChange: (nextOpen) => {
          setOpen(nextOpen);
          onAfterOpenChange?.(nextOpen);
        },
      }}
      groups={groups}
      prefix={{ label: t("table.compare", { defaultValue: "Compare" }) }}
      dropdownWidth="extra-wide"
      search={{
        placeholder: t("searchExperiments", {
          defaultValue: "Search experiments...",
        }),
        value: searchQuery,
        onValueChange: onSearchChange,
      }}
      emptyMessage={t("noExperimentsFound", {
        defaultValue: "No experiments found",
      })}
      loading={
        isLoading
          ? {
              message: t("loadingExperiments", {
                defaultValue: "Loading experiments...",
              }),
            }
          : undefined
      }
      placeholder={
        selectionLimitReached
          ? t("maxExperiments", {
              defaultValue: "Max {{count}} experiments",
              count: MAX_SELECTED_EXPERIMENTS,
            })
          : t("searchExperiments", {
              defaultValue: "Search experiments...",
            })
      }
    />
  );
}
