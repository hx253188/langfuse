import { type ChangeEvent, useState } from "react";

import { useGatewayTranslation } from "@/src/features/ai-gateway/hooks/useGatewayTranslation";

import { Banner } from "@/src/components/design-system/Banner/Banner";
import { Button } from "@/src/components/design-system/Button/Button";
import { Dialog } from "@/src/components/design-system/Dialog/Dialog";
import { FormField } from "@/src/components/design-system/FormField/FormField";
import { Input } from "@/src/components/design-system/fields/Input/Input";
import {
  ConnectionSelect,
  type ConnectionSelectOption,
} from "@/src/features/ai-gateway/components/ConnectionSelect/ConnectionSelect";
import type { RouterOutputs } from "@/src/utils/api";

export type CustomModelPriceStatus = "unknown" | "priced" | "missing";

export type AddCustomModelDialogProps = {
  connections: ReadonlyArray<ConnectionSelectOption>;
  connectionId: string;
  onConnectionChange: (connectionId: string) => void;
  modelId: string;
  onModelIdChange: (modelId: string) => void;
  /** Models the selected connection already lists; undefined until they load. */
  existingModels: string[] | undefined;
  existingModelsFailed: boolean;
  /** Whether an organization or Langfuse price matches the entered model ID. */
  modelPriceStatus?: CustomModelPriceStatus;
  /** Whether the user can open the price form after adding an unpriced model. */
  canSetPrice?: boolean;
  isAdding: boolean;
  isTesting: boolean;
  /** Resolves to whether the model was added; the dialog closes only then. */
  onAdd: (model: string) => Promise<boolean>;
  onAdded: (result: { model: string; setPrice: boolean }) => void;
  onTest: (model: string) => Promise<CustomModelTestResult | undefined>;
};

export function AddCustomModelDialog({
  connections,
  connectionId,
  onConnectionChange,
  modelId,
  onModelIdChange,
  existingModels,
  existingModelsFailed,
  modelPriceStatus = "unknown",
  canSetPrice = false,
  isAdding,
  isTesting,
  onAdd,
  onAdded,
  onTest,
}: AddCustomModelDialogProps) {
  const { t } = useGatewayTranslation();
  const [test, setTest] = useState<{
    connectionId: string;
    model: string;
    result: CustomModelTestResult;
  }>();
  const model = modelId.trim();
  const isDuplicate = existingModels?.includes(model) ?? false;
  const showNoPriceWarning =
    model.length > 0 && !isDuplicate && modelPriceStatus === "missing";
  const shouldSetPriceAfterAdd = showNoPriceWarning && canSetPrice;
  const noPriceHint = canSetPrice
    ? t("customModelNoPriceHintSettable", {
        defaultValue:
          "You can set one in the next step, or later from the model list.",
      })
    : t("customModelNoPriceHintUntracked", {
        defaultValue:
          "Cost won't be tracked until an organization price is configured.",
      });
  // A result only applies to the connection and model ID it was sent for.
  const testResult =
    test?.connectionId === connectionId && test.model === model
      ? test.result
      : undefined;
  const addDisabledReason = getAddDisabledReason(
    {
      model,
      existingModelsLoaded: existingModels !== undefined,
      existingModelsFailed,
      isDuplicate,
      testSucceeded: testResult?.success === true,
    },
    t,
  );

  async function handleAdd() {
    if (await onAdd(model)) {
      onAdded({ model, setPrice: shouldSetPriceAfterAdd });
    }
  }

  function handleModelIdChange(event: ChangeEvent<HTMLInputElement>) {
    onModelIdChange(event.target.value);
  }

  async function handleTest() {
    const result = await onTest(model);
    if (result) setTest({ connectionId, model, result });
  }

  return (
    <Dialog
      title={t("customModelAddTitle", { defaultValue: "Add custom model" })}
      size="md"
      actions={[
        {
          label: shouldSetPriceAfterAdd
            ? t("customModelAddAndSetPrice", {
                defaultValue: "Add and set price",
              })
            : t("customModelAddAction", { defaultValue: "Add model" }),
          onClick: handleAdd,
          loading: isAdding,
          disabled: addDisabledReason !== undefined,
          disabledReason: addDisabledReason,
        },
      ]}
    >
      <Dialog.Body>
        <p className="text-muted-foreground">
          {t("customModelAddExplanation", {
            defaultValue:
              "Add a model the provider does not list, such as a fine-tuned model or an inference profile. Gateway keys can call it once it is enabled.",
          })}
        </p>
        <FormField label={t("connection", { defaultValue: "Connection" })}>
          {({ id, inputDescribedById }) => (
            <ConnectionSelect
              id={id}
              aria-describedby={inputDescribedById}
              placeholder={t("customModelSelectConnection", {
                defaultValue: "Select a connection",
              })}
              connections={connections}
              value={connectionId}
              // The add mutation's cache updates follow the selected connection.
              disabled={isAdding}
              onChange={onConnectionChange}
            />
          )}
        </FormField>
        <FormField
          label={t("customModelModelIdLabel", { defaultValue: "Model ID" })}
          description={
            isDuplicate
              ? t("customModelAlreadyListed", {
                  defaultValue: "This model is already listed.",
                })
              : undefined
          }
        >
          {({ id, inputDescribedById }) => (
            <Input
              id={id}
              aria-describedby={inputDescribedById}
              value={modelId}
              placeholder="e.g. ft:gpt-4o-mini:my-org::abc123"
              autoFocus
              error={isDuplicate}
              onChange={handleModelIdChange}
            />
          )}
        </FormField>
        <div className="flex flex-col gap-3 rounded-lg border p-3">
          <div className="flex items-center justify-between gap-3">
            <p
              className={
                testResult ? "text-foreground" : "text-muted-foreground"
              }
            >
              {testResult
                ? t("customModelTestedHere", {
                    defaultValue: "Test this model with this connection",
                  })
                : t("customModelNotTestedYet", {
                    defaultValue:
                      "This model hasn't been tested with this connection yet.",
                  })}
            </p>
            <Button
              variant="outline"
              size="sm"
              text={
                testResult
                  ? t("testAgain", { defaultValue: "Test again" })
                  : t("customModelSendTestRequest", {
                      defaultValue: "Send test request",
                    })
              }
              loading={isTesting}
              disabled={model.length === 0}
              onClick={handleTest}
            />
          </div>
          {testResult ? <CustomModelTestOutcome result={testResult} /> : null}
        </div>
        {showNoPriceWarning ? (
          <Banner variant="warning">
            <span className="font-bold">
              {t("customModelNoPriceFound", {
                defaultValue: "No price found for this model.",
              })}
            </span>{" "}
            {noPriceHint}
          </Banner>
        ) : null}
      </Dialog.Body>
    </Dialog>
  );
}

function getAddDisabledReason(
  params: {
    model: string;
    existingModelsLoaded: boolean;
    existingModelsFailed: boolean;
    isDuplicate: boolean;
    testSucceeded: boolean;
  },
  t: ReturnType<typeof useGatewayTranslation>["t"],
) {
  if (params.model.length === 0) {
    return t("customModelEnterId", { defaultValue: "Enter a model ID." });
  }
  if (params.existingModelsFailed) {
    return t("customModelsLoadFailed", {
      defaultValue: "This connection's models could not be loaded.",
    });
  }
  if (!params.existingModelsLoaded) {
    return t("customModelsLoading", {
      defaultValue: "Loading this connection's models.",
    });
  }
  if (params.isDuplicate) {
    return t("customModelAlreadyListed", {
      defaultValue: "This model is already listed.",
    });
  }
  if (!params.testSucceeded) {
    return t("customModelTestFirst", {
      defaultValue: "Send a successful test request first.",
    });
  }
  return undefined;
}

function CustomModelTestOutcome({ result }: { result: CustomModelTestResult }) {
  const { t } = useGatewayTranslation();
  if (result.success) {
    return (
      <Banner
        variant="success"
        title={t("customModelRequestAccepted", {
          defaultValue: "Request accepted",
        })}
      >
        {t("customModelRequestAcceptedBody", {
          defaultValue:
            "The provider responded in {{durationMs}}ms. This model is ready to add.",
          durationMs: result.durationMs,
        })}
      </Banner>
    );
  }
  const title = result.status
    ? t("customModelRequestFailedStatus", {
        defaultValue: "Request failed — {{status}}",
        status: result.status,
      })
    : t("customModelRequestFailed", { defaultValue: "Request failed" });
  return (
    <Banner variant="error" title={title}>
      <p className="ph-no-capture break-words">{result.error}</p>
    </Banner>
  );
}

type CustomModelTestResult = RouterOutputs["aiGateway"]["testConnectionModel"];
