import { useFieldArray, type UseFormReturn } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { type TFunction } from "i18next";
import { Lock, LockOpen, Plus, X } from "@langfuse/icons";

import {
  WebhookContentTypeHeader,
  WebhookDefaultHeaders,
  WebhookSignatureHeader,
  WebhookUserAgentHeader,
} from "@langfuse/shared";
import { Button } from "@/src/components/design-system/Button/Button";
import { Form } from "@/src/components/design-system/Form/Form";
import { IconButton } from "@/src/components/design-system/IconButton/IconButton";
import { Input } from "@/src/components/design-system/fields/Input/Input";
import { type MonitorAutomationFormValues } from "../helpers/monitorAutomationFormSchema";
import { stripUrlScheme } from "../helpers/stripUrlScheme";

const defaultHeaders = [
  {
    name: WebhookContentTypeHeader,
    value: WebhookDefaultHeaders[WebhookContentTypeHeader],
  },
  {
    name: WebhookUserAgentHeader,
    value: WebhookDefaultHeaders[WebhookUserAgentHeader],
  },
  { name: WebhookSignatureHeader, value: "t=<timestamp>,v1=<signature>" },
];

/** WebhookActionFields collects the https endpoint and the custom request headers. */
export function WebhookActionFields({
  form,
}: {
  form: UseFormReturn<MonitorAutomationFormValues>;
}) {
  return (
    <>
      <WebhookUrlField form={form} />
      <WebhookHeadersField form={form} />
    </>
  );
}

/** WebhookUrlField takes the host and path; the https scheme is fixed in the prefix. */
function WebhookUrlField({
  form,
}: {
  form: UseFormReturn<MonitorAutomationFormValues>;
}) {
  const { t } = useTranslation("monitors");
  return (
    <Form.InputField
      control={form.control}
      name="webhook.url"
      label={t("webhookUrl", { defaultValue: "Webhook URL" })}
      description={t("webhookUrlDescription", {
        defaultValue: "Called whenever the severity changes.",
      })}
      transformValue={stripUrlScheme}
      prefix={{ label: "POST" }}
      valuePrefix="https://"
      inputMode="url"
      placeholder="example.com/webhook"
    />
  );
}

/** WebhookHeadersField shows the headers Langfuse adds and edits the custom ones. */
function WebhookHeadersField({
  form,
}: {
  form: UseFormReturn<MonitorAutomationFormValues>;
}) {
  const { t } = useTranslation("monitors");
  const headers = useFieldArray({
    control: form.control,
    name: "webhook.headers",
  });

  return (
    <Form.CompositeField
      label={t("headers", { defaultValue: "Headers" })}
      sublabel={t("headersDescription", {
        defaultValue: "Default headers are automatically added by Melwatch.",
      })}
    >
      <div className="flex flex-col gap-2">
        {defaultHeaders.map((header) => (
          <div key={header.name} className="grid grid-cols-2 gap-2">
            <Input
              aria-label={t("headerName", { defaultValue: "Header name" })}
              value={header.name}
              disabled
            />
            <Input
              aria-label={t("headerValue", { defaultValue: "Header value" })}
              value={header.value}
              disabled
            />
          </div>
        ))}
        <p className="text-muted-foreground pt-2 text-sm">
          {t("optionalCustomHeaders", {
            defaultValue:
              "Optional custom headers to include in the webhook request:",
          })}
        </p>
        {headers.fields.map((header, index) => (
          <CustomHeaderRow
            key={header.id}
            form={form}
            index={index}
            onRemove={() => headers.remove(index)}
          />
        ))}
        <div className="pt-1">
          <Button
            type="button"
            variant="secondary"
            text={t("addCustomHeader", {
              defaultValue: "Add custom header",
            })}
            icon={Plus}
            onClick={() =>
              headers.append({ name: "", value: "", isSecret: false })
            }
          />
        </div>
      </div>
    </Form.CompositeField>
  );
}

/** CustomHeaderRow edits one custom header; a locked header is stored as a secret. */
function CustomHeaderRow({
  form,
  index,
  onRemove,
}: {
  form: UseFormReturn<MonitorAutomationFormValues>;
  index: number;
  onRemove: () => void;
}) {
  const { t } = useTranslation("monitors");
  const isSecret = form.watch(`webhook.headers.${index}.isSecret`);
  const nameError = form.formState.errors.webhook?.headers?.[index]?.name;
  const valueError = form.formState.errors.webhook?.headers?.[index]?.value;
  const errorMessage = nameError?.message ?? valueError?.message;

  return (
    <div className="flex flex-col gap-1">
      <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto] items-center gap-2">
        <Input
          aria-label={t("headerName", { defaultValue: "Header name" })}
          placeholder={t("headerName", { defaultValue: "Header name" })}
          error={!!nameError}
          {...form.register(`webhook.headers.${index}.name`)}
        />
        <Input
          aria-label={t("headerValue", { defaultValue: "Header value" })}
          placeholder={t("value", { defaultValue: "Value" })}
          type={headerValueInputType(isSecret)}
          error={!!valueError}
          {...form.register(`webhook.headers.${index}.value`)}
        />
        <div className="flex items-center gap-1">
          <IconButton
            icon={lockIcon(isSecret)}
            label={lockLabel(isSecret, t)}
            aria-pressed={isSecret}
            onClick={() =>
              form.setValue(`webhook.headers.${index}.isSecret`, !isSecret)
            }
          />
          <IconButton
            icon={X}
            label={t("removeHeader", { defaultValue: "Remove header" })}
            onClick={onRemove}
          />
        </div>
      </div>
      {errorMessage && <Form.Error message={errorMessage} />}
    </div>
  );
}

/** headerValueInputType masks secret header values. */
function headerValueInputType(isSecret: boolean): "password" | "text" {
  if (isSecret) return "password";
  return "text";
}

/** lockIcon shows a closed lock for secret headers. */
function lockIcon(isSecret: boolean) {
  if (isSecret) return Lock;
  return LockOpen;
}

/** lockLabel names what the lock toggle will do. */
function lockLabel(isSecret: boolean, t: TFunction<"monitors">): string {
  if (isSecret)
    return t("makeHeaderPublic", { defaultValue: "Make header public" });
  return t("makeHeaderSecret", { defaultValue: "Make header secret" });
}
