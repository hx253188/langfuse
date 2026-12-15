import { useTranslation } from "react-i18next";
import { type MultiQueryTab } from "@langfuse/shared/dashboards";
import { Input } from "@/src/components/design-system/fields/Input/Input";
import { SelectInput } from "@/src/components/design-system/fields/SelectInput/SelectInput";
import { EditorFieldRow } from "./EditorFieldRow";

/** Chart settings that depend on the chart type: histogram bins, missing table values. */
export function MultiQueryDisplayOptions({
  tab,
  onChange,
  track,
}: {
  tab: MultiQueryTab;
  onChange: (tab: MultiQueryTab) => void;
  track: (action: string, count?: number) => void;
}) {
  const { t } = useTranslation("dashboards");
  const display = (next: Partial<MultiQueryTab["display"]>) =>
    onChange({ ...tab, display: { ...tab.display, ...next } });
  return (
    <div className="flex flex-col gap-2">
      {tab.display.chartType === "HISTOGRAM" && (
        <EditorFieldRow label={t("binsLabel", { defaultValue: "Bins" })}>
          <Input
            aria-label={t("histogramBinsAria", {
              defaultValue: "Histogram bins",
            })}
            type="number"
            min={1}
            max={100}
            value={tab.display.bins ?? 10}
            onChange={(e) => display({ bins: Number(e.target.value) })}
          />
        </EditorFieldRow>
      )}
      {tab.display.chartType === "PIVOT_TABLE" && (
        <EditorFieldRow label={t("noValueLabel", { defaultValue: "No value" })}>
          <div className="min-w-0 flex-1">
            <SelectInput
              aria-label={t("missingBreakdownValuesAria", {
                defaultValue: "Missing breakdown values",
              })}
              placeholder={t("chooseVisibility", {
                defaultValue: "Choose visibility",
              })}
              value={tab.display.hideUnattributedRows ? "hide" : "show"}
              options={[
                {
                  value: "show",
                  label: t("showAsUnknown", {
                    defaultValue: "Show as Unknown",
                  }),
                },
                {
                  value: "hide",
                  label: t("hideRows", { defaultValue: "Hide rows" }),
                },
              ]}
              onValueChange={(value) => {
                display({ hideUnattributedRows: value === "hide" });
                track("multi_query_missing_groups_changed");
              }}
            />
          </div>
        </EditorFieldRow>
      )}
    </div>
  );
}
