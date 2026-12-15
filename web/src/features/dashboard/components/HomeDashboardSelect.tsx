import { type ComponentProps } from "react";
import { useTranslation } from "react-i18next";
import { SelectInput } from "@/src/components/design-system/fields/SelectInput/SelectInput";

export function HomeDashboardSelect({
  options,
  value,
  onValueChange,
  currentDashboardName,
}: Pick<
  ComponentProps<typeof SelectInput<string>>,
  "options" | "value" | "onValueChange"
> & {
  currentDashboardName: string;
}) {
  const { t } = useTranslation("dashboards");
  return (
    <div className="w-auto max-w-60">
      <SelectInput
        options={options}
        value={value}
        onValueChange={(id) => {
          if (id === value) return;
          onValueChange(id);
        }}
        placeholder={currentDashboardName}
        search={{
          placeholder: t("searchDashboards", {
            defaultValue: "Search dashboards...",
          }),
        }}
        align="end"
        dropdownWidth="wide"
        emptyMessage={t("noDashboardsFound", {
          defaultValue: "No dashboards found",
        })}
        aria-label={t("homeDashboardAria", { defaultValue: "Home dashboard" })}
      />
    </div>
  );
}
