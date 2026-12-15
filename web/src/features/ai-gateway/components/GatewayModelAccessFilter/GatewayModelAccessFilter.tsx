import { useGatewayTranslation } from "@/src/features/ai-gateway/hooks/useGatewayTranslation";

import { Tabs } from "@/src/components/design-system/Tabs/Tabs";

export type GatewayModelAccessFilterValue = "all" | "available";

export type GatewayModelAccessFilterProps = {
  value: GatewayModelAccessFilterValue;
  onChange: (value: GatewayModelAccessFilterValue) => void;
};

/** Segmented toggle between all connection models and those available to the viewer. */
export function GatewayModelAccessFilter({
  value,
  onChange,
}: GatewayModelAccessFilterProps) {
  const { t } = useGatewayTranslation();
  function handleValueChange(nextValue: string) {
    if (nextValue === "all" || nextValue === "available") {
      onChange(nextValue);
    }
  }

  return (
    <Tabs value={value} onValueChange={handleValueChange}>
      <Tabs.List
        variant="inset"
        size="md"
        aria-label={t("accessFilter", { defaultValue: "Access filter" })}
      >
        <Tabs.Trigger value="all" label={t("all", { defaultValue: "All" })} />
        <Tabs.Trigger
          value="available"
          label={t("available", { defaultValue: "Available" })}
        />
      </Tabs.List>
    </Tabs>
  );
}
