/* eslint-disable no-nested-ternary */
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { ExpandToggle } from "@/src/components/design-system/ExpandToggle/ExpandToggle";
import { Banner } from "@/src/components/design-system/Banner/Banner";
import { type BulkDatasetItemValidationError } from "@langfuse/shared";

type CsvImportValidationErrorProps = {
  errors: BulkDatasetItemValidationError[];
};

export const CsvImportValidationError: React.FC<
  CsvImportValidationErrorProps
> = ({ errors }) => {
  const { t } = useTranslation("datasets");
  const [isExpanded, setIsExpanded] = useState(false);

  const errorCount = errors.length;
  const hasMoreThan10 = errorCount >= 10; // Backend might limit errors

  return (
    <div className="mt-4">
      <Banner
        variant="error"
        title={t("schemaValidationFailed", {
          defaultValue: "Schema validation failed",
        })}
      >
        <div className="flex flex-col gap-3">
          <p>
            {hasMoreThan10
              ? t("itemsFailedValidationShowingFirst", {
                  defaultValue:
                    "{{count}}+ items failed validation. Showing first {{count}} errors.",
                  count: errorCount,
                })
              : t("itemsFailedValidation", {
                  defaultValue: "{{count}} item{{plural}} failed validation.",
                  count: errorCount,
                  plural: errorCount === 1 ? "" : "s",
                })}
          </p>
          <p>
            {t("csvSchemaMismatch", {
              defaultValue:
                "The CSV data does not match the required schema for this dataset. Fix the errors in your CSV file and try importing again.",
            })}
          </p>

          <ExpandToggle
            variant="icon"
            expanded={isExpanded}
            label={t("showErrorDetails", {
              defaultValue: "Show error details",
            })}
            expandedLabel={t("hideErrorDetails", {
              defaultValue: "Hide error details",
            })}
            onExpandedChange={setIsExpanded}
          />

          {isExpanded && (
            <div className="border-destructive/20 bg-destructive/5 mt-3 max-h-[400px] space-y-3 overflow-y-auto rounded-md border p-3">
              {errors.map((error, idx) => (
                <div
                  key={`${error.itemIndex}-${error.field}`}
                  className="border-destructive/10 space-y-1 border-b pb-3 last:border-0 last:pb-0"
                >
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs">#{idx + 1}</span>
                    <span>
                      {t("csvRow", {
                        defaultValue: "CSV Row {{row}}:",
                        row: error.itemIndex + 2,
                      })}{" "}
                      {error.field === "input"
                        ? t("inputField", { defaultValue: "Input" })
                        : error.field === "metadata"
                          ? t("metadataField", { defaultValue: "Metadata" })
                          : t("expectedOutputField", {
                              defaultValue: "Expected Output",
                            })}
                    </span>
                  </div>

                  <ul className="ml-6 space-y-1">
                    {error.errors.map((err, errIdx) => (
                      <li key={errIdx}>
                        {err.path !== "/" && (
                          <span className="font-mono text-xs">
                            {err.path}:{" "}
                          </span>
                        )}
                        {err.message}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}

              {hasMoreThan10 && (
                <p className="pt-2">
                  {t("fixErrorsHint", {
                    defaultValue:
                      "Fix these errors to see if there are additional validation issues.",
                  })}
                </p>
              )}
            </div>
          )}
        </div>
      </Banner>
    </div>
  );
};
