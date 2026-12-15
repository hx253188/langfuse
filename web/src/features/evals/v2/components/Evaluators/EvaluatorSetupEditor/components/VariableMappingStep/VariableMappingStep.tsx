import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";

import { Stepper } from "@/src/components/design-system/Stepper/Stepper";

export function VariableMappingStep({
  open,
  onOpenChange,
  mappingEditor,
  variant = "variables",
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  mappingEditor: ReactNode;
  /** Prompt variables of an LLM judge, or the state of a decision model. */
  variant?: "variables" | "state";
}) {
  const { t } = useTranslation("evals");
  return (
    <Stepper
      number={2}
      size="md"
      title={
        variant === "state"
          ? t("buildStateStep", { defaultValue: "Build the state" })
          : t("mapVariablesStep", { defaultValue: "Map variables" })
      }
      open={open}
      onOpenChange={onOpenChange}
    >
      <div className="pt-2">{mappingEditor}</div>
    </Stepper>
  );
}
