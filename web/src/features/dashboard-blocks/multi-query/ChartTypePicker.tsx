import { useRef, useState, type KeyboardEvent } from "react";
import { type MultiQueryTab } from "@langfuse/shared/dashboards";
import { Button } from "@/src/components/ui/button";
import { DropdownIndicator } from "@/src/components/design-system/DropdownIndicator/DropdownIndicator";
import { PopoverController } from "@/src/components/ui/popover";
import { Tabs } from "@/src/components/design-system/Tabs/Tabs";
import { WidgetTypeIllustration } from "@/src/features/dashboard-blocks/WidgetTypeIllustration";
import { cn } from "@/src/utils/tailwind";
import { useTranslation } from "react-i18next";

export type ChartTypeLabelKey =
  | "chartTypeBar"
  | "chartTypeTopList"
  | "chartTypeLine"
  | "chartTypeArea"
  | "chartTypeBarsOverTime"
  | "chartTypeTable"
  | "chartTypePie"
  | "chartTypeBigNumber"
  | "chartTypeHistogram"
  | "chartTypeBarShort"
  | "chartTypeLineShort"
  | "chartTypeAreaShort"
  | "chartTypePieShort";
export const chartOptions = [
  { value: "VERTICAL_BAR", labelKey: "chartTypeBar" },
  { value: "HORIZONTAL_BAR", labelKey: "chartTypeTopList" },
  { value: "LINE_TIME_SERIES", labelKey: "chartTypeLine" },
  { value: "AREA_TIME_SERIES", labelKey: "chartTypeArea" },
  { value: "BAR_TIME_SERIES", labelKey: "chartTypeBarsOverTime" },
  { value: "PIVOT_TABLE", labelKey: "chartTypeTable" },
  { value: "PIE", labelKey: "chartTypePie" },
  { value: "NUMBER", labelKey: "chartTypeBigNumber" },
  { value: "HISTOGRAM", labelKey: "chartTypeHistogram" },
] satisfies {
  value: MultiQueryTab["display"]["chartType"];
  labelKey: ChartTypeLabelKey;
}[];

/** The one-row toggle: every chart type, with short names. */
const fieldOptions = [
  { value: "VERTICAL_BAR", labelKey: "chartTypeBarShort" },
  { value: "HORIZONTAL_BAR", labelKey: "chartTypeTopList" },
  { value: "LINE_TIME_SERIES", labelKey: "chartTypeLineShort" },
  { value: "AREA_TIME_SERIES", labelKey: "chartTypeAreaShort" },
  { value: "BAR_TIME_SERIES", labelKey: "chartTypeBarsOverTime" },
  { value: "PIVOT_TABLE", labelKey: "chartTypeTable" },
  { value: "PIE", labelKey: "chartTypePieShort" },
  { value: "NUMBER", labelKey: "chartTypeBigNumber" },
  { value: "HISTOGRAM", labelKey: "chartTypeHistogram" },
] satisfies {
  value: MultiQueryTab["display"]["chartType"];
  labelKey: ChartTypeLabelKey;
}[];

export function ChartTypePicker({
  value,
  onValueChange,
  onOpenChartType,
  field = false,
}: {
  value: MultiQueryTab["display"]["chartType"];
  onValueChange: (value: MultiQueryTab["display"]["chartType"]) => void;
  onOpenChartType?: () => void;
  /** List every chart type by name instead of a dropdown. */
  field?: boolean;
}) {
  const { t } = useTranslation("dashboards");
  const selectedIndex = Math.max(
    0,
    chartOptions.findIndex((option) => option.value === value),
  );
  const [focusedIndex, setFocusedIndex] = useState(selectedIndex);
  const tiles = useRef<(HTMLButtonElement | null)[]>([]);
  const moveFocus = (
    event: KeyboardEvent<HTMLButtonElement>,
    index: number,
  ) => {
    let next = index;
    const column = index % 3;
    if (event.key === "ArrowLeft") next = column > 0 ? index - 1 : index;
    else if (event.key === "ArrowRight")
      next = column < 2 ? Math.min(index + 1, chartOptions.length - 1) : index;
    else if (event.key === "ArrowUp") next = Math.max(column, index - 3);
    else if (event.key === "ArrowDown")
      next = index + 3 < chartOptions.length ? index + 3 : index;
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = chartOptions.length - 1;
    else return;
    event.preventDefault();
    setFocusedIndex(next);
    tiles.current[next]?.focus();
  };
  if (field) {
    const select = (next: string) => {
      const option = fieldOptions.find((item) => item.value === next);
      if (option && option.value !== value) onValueChange(option.value);
    };
    return (
      <div className="@container min-w-0">
        {/* Keep every chart type accessible when the preview column is narrow. */}
        <div className="hidden @2xl:block">
          <Tabs value={value} onValueChange={select} activationMode="manual">
            <Tabs.List
              variant="inset"
              size="md"
              aria-label={t("chartTypeAria", { defaultValue: "Chart type" })}
            >
              {fieldOptions.map((option) => (
                <Tabs.Trigger
                  key={option.value}
                  value={option.value}
                  label={t(option.labelKey)}
                />
              ))}
            </Tabs.List>
          </Tabs>
        </div>
        <div className="@2xl:hidden">
          <ChartTypePicker
            value={value}
            onValueChange={onValueChange}
            onOpenChartType={onOpenChartType}
          />
        </div>
      </div>
    );
  }
  return (
    <PopoverController
      align="end"
      disabled={false}
      modal={false}
      ariaLabel={t("chartTypeAria", { defaultValue: "Chart type" })}
      contentClassName="ph-no-capture w-[21rem] min-w-0 max-w-[calc(100vw-1rem)] p-2"
      onOpenChange={(open) => {
        if (!open) return;
        setFocusedIndex(selectedIndex);
        onOpenChartType?.();
      }}
      onOpenAutoFocus={(event) => {
        event.preventDefault();
        tiles.current[selectedIndex]?.focus();
      }}
      renderContent={({ closePopover }) => (
        <div
          role="group"
          aria-label={t("chartTypesAria", { defaultValue: "Chart types" })}
          className="grid min-w-0 grid-cols-3 gap-1"
        >
          {chartOptions.map((option, index) => (
            <Button
              variant="ghost"
              key={option.value}
              ref={(element) => {
                tiles.current[index] = element;
              }}
              type="button"
              aria-pressed={value === option.value}
              tabIndex={focusedIndex === index ? 0 : -1}
              onFocus={() => setFocusedIndex(index)}
              onKeyDown={(event) => moveFocus(event, index)}
              onClick={() => {
                if (value !== option.value) onValueChange(option.value);
                closePopover();
              }}
              className={cn(
                "hover:bg-accent/60 relative h-auto min-w-0 flex-col gap-1 px-1 py-2 text-center",
                value === option.value && "bg-accent",
              )}
            >
              <WidgetTypeIllustration type={option.value} />
              <span className="flex min-h-8 items-center justify-center text-xs leading-4 whitespace-normal">
                {t(option.labelKey)}
              </span>
            </Button>
          ))}
        </div>
      )}
    >
      {({ Trigger }) => (
        <Trigger
          type="button"
          aria-label={t("chartTypeAria", { defaultValue: "Chart type" })}
          className="hover:bg-accent focus-visible:ring-ring inline-flex min-h-7 max-w-full items-center gap-1.5 rounded px-1.5 text-left text-sm font-bold focus-visible:ring-2 focus-visible:outline-hidden"
        >
          <span
            className="min-w-0 truncate"
            title={t(chartOptions[selectedIndex]!.labelKey)}
          >
            {t(chartOptions[selectedIndex]!.labelKey)}
          </span>
          <DropdownIndicator />
        </Trigger>
      )}
    </PopoverController>
  );
}
