import type { ComponentProps } from "react";
import { useTranslation } from "react-i18next";

import { AIAssistedInput } from "@/src/components/ui/AIAssistedInput";
import { Label } from "@/src/components/ui/label";
import { InfoHint } from "@/src/components/design-system/InfoHint/InfoHint";
import { Stepper } from "@/src/components/design-system/Stepper/Stepper";

export function NameStep({
  step,
  variant,
  open,
  onOpenChange,
  name,
  onNameChange,
  description,
  onDescriptionChange,
  nameAIAssistance,
  descriptionAIAssistance,
}: {
  step: number;
  variant: "default" | "decisionModel";
  open: boolean;
  onOpenChange: (open: boolean) => void;
  name: string;
  onNameChange: (name: string) => void;
  description: string;
  onDescriptionChange: (description: string) => void;
  nameAIAssistance: ComponentProps<typeof AIAssistedInput>["aiAssistance"];
  descriptionAIAssistance: ComponentProps<
    typeof AIAssistedInput
  >["aiAssistance"];
}) {
  const { t } = useTranslation("evals");
  return (
    <Stepper
      number={step}
      size="md"
      title={t("nameEvaluatorStep", { defaultValue: "Name evaluator" })}
      open={open}
      onOpenChange={onOpenChange}
    >
      <div className="grid grid-cols-1 gap-4 pt-2 md:grid-cols-2">
        <div className="space-y-2">
          <div className="flex items-center gap-1.5">
            <Label htmlFor="evaluator-name" className="text-muted-foreground">
              {t("name", { defaultValue: "Name" })}
            </Label>
            {variant === "default" ? (
              <InfoHint
                label={t("aboutEvaluatorNamesLabel", {
                  defaultValue: "About evaluator names",
                })}
                content={t("aboutEvaluatorNamesContent", {
                  defaultValue:
                    "The evaluator name is also used as the score name for the scores it produces.",
                })}
              />
            ) : null}
          </div>
          <AIAssistedInput
            id="evaluator-name"
            value={name}
            onChange={(event) => onNameChange(event.target.value)}
            placeholder={
              nameAIAssistance.state === "generating"
                ? t("generatingName", { defaultValue: "Generating a name…" })
                : t("evaluatorNamePlaceholder", {
                    defaultValue: "Evaluator name",
                  })
            }
            aiAssistance={nameAIAssistance}
          />
        </div>
        <div className="space-y-2">
          <Label
            htmlFor="evaluator-description"
            className="text-muted-foreground flex items-center gap-1"
          >
            {t("descriptionLabel", { defaultValue: "Description" })}
            <span className="text-muted-foreground font-normal">
              {t("optional", { defaultValue: "(optional)" })}
            </span>
          </Label>
          <AIAssistedInput
            id="evaluator-description"
            value={description}
            onChange={(event) => onDescriptionChange(event.target.value)}
            placeholder={
              descriptionAIAssistance.state === "generating"
                ? t("generatingDescription", {
                    defaultValue: "Generating a description…",
                  })
                : t("evaluatorDescriptionPlaceholder", {
                    defaultValue: "Describe what this evaluator measures",
                  })
            }
            fieldName="description"
            aiAssistance={descriptionAIAssistance}
          />
        </div>
      </div>
    </Stepper>
  );
}
