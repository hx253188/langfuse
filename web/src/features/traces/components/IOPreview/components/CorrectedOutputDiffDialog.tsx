/* eslint-disable no-nested-ternary, @typescript-eslint/no-deprecated, @typescript-eslint/no-use-before-define -- Legacy UI usage retained during migration to design-system components. */
import React from "react";
import { useTranslation } from "react-i18next";
import { Banner } from "@/src/components/design-system/Banner/Banner";
import { Button } from "@/src/components/ui/button";
import {
  Dialog,
  DialogBody,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/src/components/ui/dialog";
import DiffViewer from "@/src/components/DiffViewer";

type CorrectedOutputDiffDialogProps = {
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
  actualOutput?: unknown;
  correctedOutput: string;
  strictJsonMode: boolean;
  /**
   * True when the original output exists but was too large to load into the
   * view (gated). Distinguishes "too large to diff" from "no output at all".
   */
  actualOutputTooLarge?: boolean;
};

/**
 * Formats output for diff display
 * @param output - The output to format
 * @param strictJsonMode - Whether to enforce JSON formatting
 * @returns Formatted string for display
 */
const formatOutputForDiff = (
  output: unknown,
  strictJsonMode: boolean,
): string => {
  if (output === null || output === undefined) {
    return "";
  }

  // If strict JSON mode, try to format as JSON
  if (strictJsonMode) {
    try {
      // If it's already a string, try to parse it first
      if (typeof output === "string") {
        const parsed = JSON.parse(output);
        return JSON.stringify(parsed, null, 2);
      }
      // Otherwise just stringify the object
      return JSON.stringify(output, null, 2);
    } catch {
      // If JSON formatting fails, fall back to string representation
      return typeof output === "string" ? output : JSON.stringify(output);
    }
  }

  // Non-strict mode: convert to string
  return typeof output === "string" ? output : JSON.stringify(output, null, 2);
};

export const CorrectedOutputDiffDialog: React.FC<
  CorrectedOutputDiffDialogProps
> = ({ isOpen, setIsOpen, ...bodyProps }) => {
  const { t } = useTranslation("traces");
  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogContent size="xl">
        <DialogHeader>
          <DialogTitle>
            {t("io.outputCorrectionDiff", {
              defaultValue: "Output Correction Diff",
            })}
          </DialogTitle>
          <DialogDescription>
            {t("io.outputCorrectionDiffDescription", {
              defaultValue: t("compareOriginalCorrected", {
                defaultValue:
                  "Compare the original output with the corrected version",
              }),
            })}
          </DialogDescription>
        </DialogHeader>

        <CorrectedOutputDiffBody {...bodyProps} />

        <DialogFooter>
          <Button onClick={() => setIsOpen(false)}>
            {t("io.close", { defaultValue: "Close" })}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

// Rendered inside DialogContent so formatting only runs while the dialog is shown.
const CorrectedOutputDiffBody = ({
  actualOutput,
  correctedOutput,
  strictJsonMode,
  actualOutputTooLarge = false,
}: Omit<CorrectedOutputDiffDialogProps, "isOpen" | "setIsOpen">) => {
  const { t } = useTranslation("traces");
  const formattedActualOutput = formatOutputForDiff(
    actualOutput,
    strictJsonMode,
  );
  const formattedCorrectedOutput = formatOutputForDiff(
    correctedOutput,
    strictJsonMode,
  );

  // Check if there's no original output to compare. When the output exists but
  // was too large to load into the view, we cannot diff it — but that is not
  // the same as there being no original output.
  const hasNoOriginalOutput =
    !actualOutputTooLarge &&
    (actualOutput === null || actualOutput === undefined);

  return (
    <DialogBody>
      {actualOutputTooLarge ? (
        <div className="space-y-4">
          <Banner
            title={t("io.originalOutputTooLarge", {
              defaultValue: "Original output too large to diff",
            })}
          >
            {t("io.originalOutputTooLargeBody", {
              defaultValue:
                "The original output is too large to load here, so it cannot be compared side by side. Your correction is shown below and will be saved as-is.",
            })}
          </Banner>
          <div>
            <p className="mb-1 text-sm font-bold">
              {t("io.correctedOutputLabel", {
                defaultValue: "Corrected Output",
              })}
            </p>
            <pre className="ph-no-capture bg-muted/30 max-h-[50vh] overflow-auto rounded-md border p-3 text-xs break-words whitespace-pre-wrap">
              {formattedCorrectedOutput}
            </pre>
          </div>
        </div>
      ) : hasNoOriginalOutput ? (
        <div className="flex flex-col items-center justify-center p-8 text-center">
          <div className="text-muted-foreground">
            <p className="text-lg font-bold">
              {t("io.noOriginalOutput", {
                defaultValue: "No original output",
              })}
            </p>
            <p className="mt-2 text-sm">
              {t("io.noOriginalOutputBody", {
                defaultValue:
                  "There is no original output to compare with the correction.",
              })}
            </p>
          </div>
        </div>
      ) : (
        <div className="ph-no-capture space-y-4">
          <DiffViewer
            oldString={formattedActualOutput}
            newString={formattedCorrectedOutput}
            oldLabel={t("io.originalOutputLabel", {
              defaultValue: "Original Output",
            })}
            newLabel={t("io.correctedOutputLabel", {
              defaultValue: "Corrected Output",
            })}
          />
        </div>
      )}
    </DialogBody>
  );
};
