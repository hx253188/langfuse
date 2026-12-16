import { useTranslation } from "react-i18next";
import { type ChangeEvent } from "react";
import { Input } from "@/src/components/design-system/fields/Input/Input";
import { SelectInput } from "@/src/components/design-system/fields/SelectInput/SelectInput";
import { MultiSelectInput } from "@/src/components/design-system/fields/MultiSelectInput/MultiSelectInput";
import { type ExperimentFilterDraft } from "./experimentFilterEditing";
import { type ExperimentFilterOptions } from "./experimentFilterTypes";

export function ExperimentFilterValueEditor({
  draft,
  options,
  onChange,
}: ExperimentFilterValueEditorProps) {
  const { t } = useTranslation("experiments");
  function handleTextChange(event: ChangeEvent<HTMLInputElement>) {
    onChange(event.target.value);
  }

  if (draft.type === "stringOptions" || draft.type === "categoryOptions") {
    const values = Array.isArray(draft.value) ? draft.value : [];
    const offered =
      draft.type === "stringOptions"
        ? (options?.level ?? ["DEBUG", "DEFAULT", "WARNING", "ERROR"])
        : (options?.score_categories?.[draft.key] ?? []);
    return (
      <MultiSelectInput
        aria-label="Filter values"
        value={values}
        options={[...new Set([...offered, ...values])].map((value) => ({
          value,
          label: value,
        }))}
        onValueChange={onChange}
        placeholder={t("selectValues", { defaultValue: "Select values" })}
        selectedLabel={values.join(", ")}
        searchPlaceholder={t("searchValues", { defaultValue: "Search values" })}
        emptyMessage={
          options
            ? t("noValuesForScore", {
                defaultValue: "No values for this score",
              })
            : t("loadingValues", { defaultValue: "Loading values…" })
        }
      />
    );
  }
  if (draft.type === "booleanObject" || draft.type === "boolean")
    return (
      <SelectInput
        aria-label="Filter value"
        value={String(draft.value)}
        options={[
          { value: "true", label: "true" },
          { value: "false", label: "false" },
        ]}
        onValueChange={onChange}
        placeholder={t("selectValue", { defaultValue: "Select value" })}
      />
    );
  return (
    <Input
      aria-label="Filter value"
      value={String(draft.value)}
      onChange={handleTextChange}
      placeholder="Value"
      inputMode={draft.type === "numberObject" ? "decimal" : "text"}
    />
  );
}

type ExperimentFilterValueEditorProps = {
  draft: ExperimentFilterDraft;
  options: ExperimentFilterOptions | undefined;
  onChange: (value: ExperimentFilterDraft["value"]) => void;
};
