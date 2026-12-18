import { type ComponentProps } from "react";
import { useTranslation } from "react-i18next";
import { SelectInput } from "@/src/components/design-system/fields/SelectInput/SelectInput";

type ExperimentBaselineSelectProps = {
  options: ComponentProps<typeof SelectInput<string>>["options"];
  baselineId?: string;
  baselineName?: string;
  isLoading?: boolean;
  onBaselineChange: (id: string) => void;
  onBaselineClear: () => void;
};

export function ExperimentBaselineSelect({
  options,
  baselineId,
  baselineName,
  isLoading,
  onBaselineChange,
  onBaselineClear,
}: ExperimentBaselineSelectProps) {
  const { t } = useTranslation("experiments");
  return (
    <SelectInput
      options={options}
      value={baselineId ?? ""}
      onValueChange={onBaselineChange}
      placeholder={
        baselineName ??
        baselineId ??
        t("selectBaseline", {
          defaultValue: "Select baseline...",
        })
      }
      emptyMessage={t("noExperimentsFound", {
        defaultValue: "No experiments found",
      })}
      search={{
        placeholder: t("searchExperiments", {
          defaultValue: "Search experiments...",
        }),
      }}
      disabled={isLoading}
      prefix={{
        label: t("baseline", { defaultValue: "Baseline" }),
      }}
      clearAction={
        baselineId
          ? {
              label: t("clearBaseline", { defaultValue: "Clear baseline" }),
              onClear: onBaselineClear,
            }
          : undefined
      }
    />
  );
}
