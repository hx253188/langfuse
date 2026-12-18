import { useTranslation } from "react-i18next";

import { MultiSelectTagInput } from "@/src/components/design-system/fields/MultiSelectTagInput/MultiSelectTagInput";

export function EnvironmentSelect({
  label,
  value,
  options,
  onValueChange,
}: {
  label?: string;
  value: string[];
  options: string[];
  onValueChange: (value: string[]) => void;
}) {
  const { t } = useTranslation("dashboards");
  const resolvedLabel = label ?? t("environmentLabel", { defaultValue: "Env" });
  const available = [...new Set([...options, ...value])];
  const allSelected = available.every((option) => value.includes(option));
  const selectAllLabel = allSelected
    ? t("deselectAll", { defaultValue: "Deselect All" })
    : t("selectAll", { defaultValue: "Select All" });

  return (
    <div className="w-fit max-w-[min(100%,20rem)] min-w-0">
      <MultiSelectTagInput
        noCapture
        aria-label={t("environmentAria", { defaultValue: "Environment" })}
        value={value}
        onValueChange={onValueChange}
        options={available.map((option) => ({
          value: option,
          label:
            option === ""
              ? t("emptyEnvOption", { defaultValue: "(empty)" })
              : option,
        }))}
        prefix={{ label: resolvedLabel, appearance: "inline" }}
        sizing="compact"
        placeholder={t("allEnvironments", { defaultValue: "All environments" })}
        searchPlaceholder={t("environmentLabel", { defaultValue: "Env" })}
        emptyMessage={t("noResultsFound", {
          defaultValue: "No results found.",
        })}
        selectAllLabel={available.length > 0 ? selectAllLabel : undefined}
        dropdownWidth="wide"
      />
    </div>
  );
}
