import React from "react";
import { useTranslation } from "react-i18next";
import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/src/components/ui/form";
import { Input } from "@/src/components/ui/input";
import { Textarea } from "@/src/components/ui/textarea";
import { type ExperimentDetailsStepProps } from "@/src/features/experiments/types/stepProps";
import { StepHeader } from "@/src/features/experiments/components/shared/StepHeader";

export const ExperimentDetailsStep: React.FC<ExperimentDetailsStepProps> = ({
  formState,
}) => {
  const { t } = useTranslation("experiments");
  const { form } = formState;
  return (
    <div className="space-y-6">
      <StepHeader
        title={t("form.detailsTitle", {
          defaultValue: "Experiment Run Details",
        })}
        description={t("form.detailsDescription", {
          defaultValue:
            "Provide a name and optional description for your experiment to help identify and track it.",
        })}
      />

      <FormField
        control={form.control}
        name="name"
        render={({ field }) => (
          <FormItem>
            <FormLabel>
              {t("form.experimentName", { defaultValue: "Experiment name" })}
            </FormLabel>
            <FormControl>
              <Input
                {...field}
                placeholder={t("form.experimentNamePlaceholder", {
                  defaultValue: "Enter experiment name",
                })}
                className="w-full"
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        control={form.control}
        name="description"
        render={({ field }) => (
          <FormItem>
            <FormLabel>
              {t("form.descriptionOptional", {
                defaultValue: "Description (optional)",
              })}
            </FormLabel>
            <FormControl>
              <Textarea
                {...field}
                placeholder={t("form.descriptionPlaceholder", {
                  defaultValue:
                    "Describe the purpose or context of this experiment",
                })}
                className="min-h-[100px] w-full"
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
    </div>
  );
};
