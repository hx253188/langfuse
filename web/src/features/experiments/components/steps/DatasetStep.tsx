import React from "react";
import { useTranslation } from "react-i18next";
import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  FormDescription,
} from "@/src/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/src/components/ui/select";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/src/components/ui/popover";
import { Banner } from "@/src/components/design-system/Banner/Banner";
import { Button } from "@/src/components/ui/button";
import { type DatasetStepProps } from "@/src/features/experiments/types/stepProps";
import { StepHeader } from "@/src/features/experiments/components/shared/StepHeader";
import { api } from "@/src/utils/api";
import { format } from "date-fns";
import { DatasetPicker } from "@/src/features/experiments/components/steps/DatasetPicker";

export const DatasetStep: React.FC<DatasetStepProps> = ({
  projectId,
  formState,
  datasetState,
  promptInfo,
}) => {
  const { t } = useTranslation("experiments");
  const { form } = formState;
  const {
    datasets,
    selectedDatasetId,
    expectedColumnsForDataset: expectedColumns,
    validationResult,
  } = datasetState;
  const { selectedPromptName, selectedPromptVersion } = promptInfo;

  // Fetch dataset versions when a dataset is selected
  const { data: datasetVersions } = api.datasets.listDatasetVersions.useQuery(
    {
      projectId,
      datasetId: selectedDatasetId || "",
    },
    {
      enabled: !!selectedDatasetId,
    },
  );

  return (
    <div className="space-y-6">
      <StepHeader
        title={t("form.datasetTitle", { defaultValue: "Dataset Selection" })}
        description={t("form.datasetDescription", {
          defaultValue:
            "Choose the dataset to run your experiment on. The dataset structure must match the prompt template variables.",
        })}
      />

      <FormField
        control={form.control}
        name="datasetId"
        render={({ field }) => (
          <FormItem>
            <FormLabel>
              {t("create.dataset", { defaultValue: "Dataset" })}
            </FormLabel>
            <div className="flex items-center gap-2">
              <DatasetPicker
                datasets={datasets ?? []}
                selectedDatasetId={field.value}
                onSelect={(datasetId) => {
                  field.onChange(datasetId);
                  form.clearErrors("datasetId");
                }}
              />

              {selectedPromptName && selectedPromptVersion !== null && (
                <Popover>
                  <PopoverTrigger asChild>
                    <Button variant="outline" className="h-8">
                      {t("form.expectedColumns", {
                        defaultValue: "Expected columns",
                      })}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-80">
                    <div className="space-y-2">
                      <h4 className="leading-none font-bold">
                        {t("form.expectedDatasetStructure", {
                          defaultValue: "Expected Dataset Structure",
                        })}
                      </h4>
                      <p className="text-muted-foreground text-sm">
                        {t("form.basedOnPrompt", {
                          defaultValue: `Based on prompt ${selectedPromptName} v${selectedPromptVersion}`,
                          name: selectedPromptName,
                          version: selectedPromptVersion,
                        })}
                      </p>
                      <div className="space-y-1 pt-2">
                        <p className="text-sm font-bold">
                          {t("form.inputVariables", {
                            defaultValue: "Input variables:",
                          })}
                        </p>
                        <ul className="list-inside list-disc text-sm">
                          {expectedColumns.inputVariables.map((variable) => (
                            <li key={variable}>{variable}</li>
                          ))}
                        </ul>
                        <p className="text-sm font-bold">
                          {t("form.expectedOutput", {
                            defaultValue: "Expected output:",
                          })}
                        </p>
                        <ul className="list-inside list-disc text-sm">
                          <li>
                            {expectedColumns.outputVariableName} (
                            {expectedColumns.outputVariableType})
                          </li>
                        </ul>
                      </div>
                    </div>
                  </PopoverContent>
                </Popover>
              )}
            </div>
            <FormMessage />
          </FormItem>
        )}
      />

      {selectedDatasetId && datasetVersions && datasetVersions.length > 0 && (
        <FormField
          control={form.control}
          name="datasetVersion"
          render={({ field }) => (
            <FormItem>
              <FormLabel>
                {t("form.datasetVersionOptional", {
                  defaultValue: "Dataset Version (Optional)",
                })}
              </FormLabel>
              <Select
                onValueChange={(value) => {
                  if (value === "latest") {
                    field.onChange(undefined);
                  } else {
                    field.onChange(new Date(value));
                  }
                }}
                value={field.value ? field.value.toISOString() : "latest"}
              >
                <FormControl>
                  <SelectTrigger>
                    <SelectValue
                      placeholder={t("form.latestVersionPlaceholder", {
                        defaultValue: "Latest version",
                      })}
                    />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  <SelectItem value="latest">
                    {t("form.latestVersionDefault", {
                      defaultValue: "Latest version (default)",
                    })}
                  </SelectItem>
                  {datasetVersions.map((version) => (
                    <SelectItem
                      key={version.toISOString()}
                      value={version.toISOString()}
                    >
                      {format(version, "MMM d, yyyy 'at' h:mm a")} (UTC)
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FormDescription>
                {t("form.datasetVersionDescription", {
                  defaultValue:
                    "Run the experiment using the dataset state at a specific point in time. Defaults to the latest version.",
                })}
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />
      )}

      {selectedDatasetId && (
        <>
          {validationResult?.isValid === false && (
            <Banner
              variant="warning"
              title={t("form.invalidConfiguration", {
                defaultValue: "Invalid configuration",
              })}
            >
              {validationResult?.message}
            </Banner>
          )}
          {validationResult?.isValid === true && (
            <Banner
              variant="success"
              title={t("form.validConfiguration", {
                defaultValue: "Valid configuration",
              })}
            >
              {t("form.validConfigurationDescription", {
                defaultValue:
                  "Matches between dataset items and prompt variables/placeholders",
              })}
              <ul className="my-2 ml-2 list-inside list-disc">
                {Object.entries(validationResult.variablesMap ?? {}).map(
                  ([variable, count]) => (
                    <li key={variable}>
                      <strong>{variable}:</strong> {count} /{" "}
                      {validationResult?.isValid
                        ? validationResult.totalItems
                        : "unknown"}
                    </li>
                  ),
                )}
              </ul>
              {t("form.itemsMissingExcluded", {
                defaultValue:
                  "Items missing all required variables and placeholders will be excluded from the dataset run.",
              })}
            </Banner>
          )}
        </>
      )}
    </div>
  );
};
