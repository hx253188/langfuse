import { type Control, Controller, useWatch } from "react-hook-form";
import { useTranslation } from "react-i18next";

import { FormField } from "@/src/components/design-system/FormField/FormField";
import { RadioCardGroup } from "@/src/components/design-system/RadioCardGroup/RadioCardGroup";
import { Textarea } from "@/src/components/ui/textarea";
import {
  CANCELLATION_NOTE_MAX_LENGTH,
  type CancellationReason,
  type CancellationReasonOption,
} from "@/src/ee/features/billing/utils/cancellationReasons";

export type CancelSubscriptionFormValues = {
  reason: CancellationReason | null;
  note: string;
};

export function CancelSubscriptionReasonStep({
  control,
  reasons,
  onAfterReasonPick,
}: {
  control: Control<CancelSubscriptionFormValues>;
  /** Called with every pick, so the dialog can count changes of mind. */
  onAfterReasonPick: (reason: CancellationReason) => void;
  /** In the order this person sees them. */
  reasons: ReadonlyArray<CancellationReasonOption>;
}) {
  const reason = useWatch({ control, name: "reason" });
  const picked = reasons.find((option) => option.id === reason);
  const { t } = useTranslation("settings");
  const options = reasons.map((option) => ({
    value: option.id,
    label: t(`cancelReason.${option.id}.label`, {
      defaultValue: option.label,
    }),
  }));

  return (
    <>
      <p className="text-muted-foreground">
        {t("cancelReason.intro", {
          defaultValue: "One click. It tells us what to fix.",
        })}
      </p>
      <Controller
        control={control}
        name="reason"
        render={({ field }) => (
          <RadioCardGroup
            aria-label={t("cancelReason.groupAria", {
              defaultValue: "Main reason for cancelling",
            })}
            orientation="vertical"
            options={options}
            value={field.value}
            onValueChange={(value) => {
              field.onChange(value);
              onAfterReasonPick(value);
            }}
          />
        )}
      />
      {picked ? (
        // The note is the customer's own words, kept out of session replay.
        <div className="ph-no-capture">
          <FormField
            control={control}
            name="note"
            label={t("cancelReason.noteLabel", {
              defaultValue: "Anything to add? (optional)",
            })}
          >
            {({
              id,
              inputDescribedById,
              value,
              onChange,
              onBlur,
              name,
              ref,
            }) => (
              <Textarea
                id={id}
                aria-describedby={inputDescribedById}
                name={name}
                ref={ref}
                value={value}
                onChange={onChange}
                onBlur={onBlur}
                placeholder={t(`cancelReason.${picked.id}.notePlaceholder`, {
                  defaultValue: picked.notePlaceholder,
                })}
                maxLength={CANCELLATION_NOTE_MAX_LENGTH}
                rows={3}
                className="resize-none"
              />
            )}
          </FormField>
        </div>
      ) : null}
    </>
  );
}
