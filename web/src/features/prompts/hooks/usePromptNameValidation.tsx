import { useEffect } from "react";
import { useTranslation } from "react-i18next";
import { type UseFormReturn } from "react-hook-form";

interface UsePromptNameValidationProps {
  currentName: string | undefined;
  allPrompts: { value: string }[] | undefined;
  form: UseFormReturn<any>;
}

export const usePromptNameValidation = ({
  currentName,
  allPrompts,
  form,
}: UsePromptNameValidationProps) => {
  const { t } = useTranslation("prompts");
  const duplicateNameMessage = t("promptNameAlreadyExists", {
    defaultValue: "Prompt name already exists.",
  });
  useEffect(() => {
    if (!currentName || !allPrompts) return;

    const isNewPrompt = !allPrompts
      ?.map((prompt) => prompt.value)
      .includes(currentName);

    if (!isNewPrompt) {
      form.setError("name", { message: duplicateNameMessage });
    } else {
      const currentError = form.getFieldState("name").error;
      if (currentError?.message === duplicateNameMessage) {
        form.clearErrors("name");
      }
    }
  }, [currentName, allPrompts, form, duplicateNameMessage]);
};
