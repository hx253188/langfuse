import { useState, type ChangeEvent } from "react";
import { useGatewayTranslation } from "@/src/features/ai-gateway/hooks/useGatewayTranslation";
import { PlusIcon, TrashIcon } from "@langfuse/icons";

import { BaseUrlPicker } from "@/src/components/BaseUrlPicker/BaseUrlPicker";
import { Button } from "@/src/components/design-system/Button/Button";
import { ExpandToggle } from "@/src/components/design-system/ExpandToggle/ExpandToggle";
import { IconButton } from "@/src/components/design-system/IconButton/IconButton";
import { Input } from "@/src/components/design-system/fields/Input/Input";
import {
  OPENAI_DATA_RESIDENCY_HINT,
  openAiBaseUrlPresets,
} from "@/src/constants/openAiBaseUrlPresets";
import { FieldHeader } from "@/src/features/ai-gateway/components/GatewaySetupPage/components/ProviderDialogController/components/FieldHeader";
import type { GatewayCustomEndpointProvider } from "@/src/features/ai-gateway/types/gatewayProvider";

export type ExtraHeaderRow = { id: string; key: string; value: string };

const createBaseUrlHints = (t: ReturnType<typeof useGatewayTranslation>["t"]) =>
  ({
    OPENAI: OPENAI_DATA_RESIDENCY_HINT,
    ANTHROPIC: t("advancedBaseUrlHintAnthropic", {
      defaultValue:
        "Anthropic default: https://api.anthropic.com (excluding /v1/messages)",
    }),
    OPENROUTER: t("advancedBaseUrlHintOpenrouter", {
      defaultValue: "OpenRouter default: https://openrouter.ai/api/v1",
    }),
    TEAMOROUTER: t("advancedBaseUrlHintTeamorouter", {
      defaultValue:
        "TeamoRouter default: https://api.teamorouter.com/v1 for the OpenAI protocols, https://api.teamorouter.com for Anthropic Messages",
    }),
  }) as Record<GatewayCustomEndpointProvider, string>;

export function AdvancedSettings({
  provider,
  baseURL,
  baseURLError,
  headers,
  storedHeaderKeys,
  isEditing,
  onBaseURLChange,
  onHeadersChange,
}: {
  provider: GatewayCustomEndpointProvider;
  baseURL: string;
  baseURLError: string | null;
  headers: ExtraHeaderRow[];
  /** Names whose values are stored; their rows may stay blank to keep the value. */
  storedHeaderKeys: string[];
  isEditing: boolean;
  onBaseURLChange: (baseURL: string) => void;
  onHeadersChange: (headers: ExtraHeaderRow[]) => void;
}) {
  const { t } = useGatewayTranslation();
  const baseUrlHints = createBaseUrlHints(t);
  const [isExpanded, setIsExpanded] = useState(false);
  const isOpenAI = provider === "OPENAI";
  const [shownBaseURLError, setShownBaseURLError] = useState<string | null>(
    null,
  );
  // A new error opens the section once. Open state stays with the user, so
  // fixing the URL never collapses it and closing it always works.
  if (baseURLError !== shownBaseURLError) {
    setShownBaseURLError(baseURLError);
    if (baseURLError) setIsExpanded(true);
  }

  const handleBaseURLChange = (event: ChangeEvent<HTMLInputElement>) => {
    onBaseURLChange(event.target.value);
  };

  return (
    <div className="space-y-6">
      <ExpandToggle
        expanded={isExpanded}
        onExpandedChange={setIsExpanded}
        label={t("advancedShow", { defaultValue: "Show advanced settings" })}
        expandedLabel={t("advancedHide", {
          defaultValue: "Hide advanced settings",
        })}
        variant="icon"
        iconPosition="right"
        size="sm"
        controls="gateway-advanced-settings"
      />
      {isExpanded ? (
        <div id="gateway-advanced-settings" className="space-y-6 border-t pt-6">
          <div className="ph-no-capture">
            <FieldHeader
              label="API Base URL"
              htmlFor="gateway-base-url"
              description={
                <>
                  {isOpenAI
                    ? null
                    : "Leave blank to use the default base URL. "}
                  {isEditing ? "Changing it requires a new secret key. " : null}
                  {baseUrlHints[provider]}
                </>
              }
            />
            <div className="space-y-1">
              {isOpenAI ? (
                <BaseUrlPicker
                  id="gateway-base-url"
                  presets={openAiBaseUrlPresets}
                  value={baseURL}
                  aria-invalid={Boolean(baseURLError)}
                  aria-describedby={
                    baseURLError ? "gateway-base-url-error" : undefined
                  }
                  error={Boolean(baseURLError)}
                  onChange={onBaseURLChange}
                />
              ) : (
                <Input
                  id="gateway-base-url"
                  placeholder={t("advancedBaseUrlDefault", {
                    defaultValue: "default",
                  })}
                  value={baseURL}
                  aria-invalid={Boolean(baseURLError)}
                  aria-describedby={
                    baseURLError ? "gateway-base-url-error" : undefined
                  }
                  error={Boolean(baseURLError)}
                  onChange={handleBaseURLChange}
                />
              )}
              {baseURLError ? (
                <p
                  id="gateway-base-url-error"
                  role="alert"
                  className="text-destructive text-sm"
                >
                  {baseURLError}
                </p>
              ) : null}
            </div>
          </div>
          <ExtraHeadersSettings
            headers={headers}
            storedHeaderKeys={storedHeaderKeys}
            onHeadersChange={onHeadersChange}
          />
        </div>
      ) : null}
    </div>
  );
}

function ExtraHeadersSettings({
  headers,
  storedHeaderKeys,
  onHeadersChange,
}: {
  headers: ExtraHeaderRow[];
  storedHeaderKeys: string[];
  onHeadersChange: (headers: ExtraHeaderRow[]) => void;
}) {
  const { t } = useGatewayTranslation();
  const handleAddHeader = () => {
    onHeadersChange([
      ...headers,
      { id: crypto.randomUUID(), key: "", value: "" },
    ]);
  };

  const handleHeaderChange = (
    id: string,
    field: "key" | "value",
    value: string,
  ) => {
    onHeadersChange(
      headers.map((header) =>
        header.id === id ? { ...header, [field]: value } : header,
      ),
    );
  };

  const handleRemoveHeader = (id: string) => {
    onHeadersChange(headers.filter((header) => header.id !== id));
  };

  return (
    <div
      role="group"
      aria-labelledby="gateway-extra-headers"
      className="ph-no-capture space-y-2"
    >
      <FieldHeader
        label={t("advancedExtraHeadersLabel", {
          defaultValue: "Extra Headers",
        })}
        id="gateway-extra-headers"
        description={t("advancedExtraHeadersDescription", {
          defaultValue:
            "Optional HTTP headers sent with every request to the provider. Header values are stored encrypted.",
        })}
      />
      {headers.map((header) => (
        <ExtraHeaderField
          key={header.id}
          header={header}
          isStored={storedHeaderKeys.includes(header.key)}
          onChange={handleHeaderChange}
          onRemove={handleRemoveHeader}
        />
      ))}
      {/* Offsets the ghost padding so the icon lines up with the inputs. */}
      <div className="-ml-3">
        <Button
          variant="ghost"
          icon={PlusIcon}
          text={t("advancedAddHeader", { defaultValue: "Add Header" })}
          onClick={handleAddHeader}
        />
      </div>
    </div>
  );
}

function ExtraHeaderField({
  header,
  isStored,
  onChange,
  onRemove,
}: {
  header: ExtraHeaderRow;
  isStored: boolean;
  onChange: (id: string, field: "key" | "value", value: string) => void;
  onRemove: (id: string) => void;
}) {
  const { t } = useGatewayTranslation();
  const handleKeyChange = (event: ChangeEvent<HTMLInputElement>) => {
    onChange(header.id, "key", event.target.value);
  };

  const handleValueChange = (event: ChangeEvent<HTMLInputElement>) => {
    onChange(header.id, "value", event.target.value);
  };

  const handleRemove = () => {
    onRemove(header.id);
  };

  return (
    <div className="flex flex-row gap-2">
      <Input
        aria-label={t("advancedHeaderNameAria", {
          defaultValue: "Header name",
        })}
        placeholder={t("advancedHeaderNameAria", {
          defaultValue: "Header name",
        })}
        value={header.key}
        onChange={handleKeyChange}
      />
      <Input
        aria-label={t("advancedHeaderValueAria", {
          defaultValue: "Header value",
        })}
        type="password"
        autoComplete="new-password"
        placeholder={
          isStored
            ? "***"
            : t("advancedHeaderValueAria", {
                defaultValue: "Header value",
              })
        }
        value={header.value}
        onChange={handleValueChange}
      />
      <IconButton
        icon={TrashIcon}
        label={t("advancedRemoveHeader", { defaultValue: "Remove header" })}
        onClick={handleRemove}
      />
    </div>
  );
}
