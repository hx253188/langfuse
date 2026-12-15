import { Plus } from "@langfuse/icons";

import { Button } from "@/src/components/design-system/Button/Button";
import { Stepper } from "@/src/components/design-system/Stepper/Stepper";
import type { getSetupStepStatus } from "@/src/features/ai-gateway/components/GatewaySetupPage/components/GatewaySetupGuide/fns/getSetupStepStatus";
import { useGatewayTranslation } from "@/src/features/ai-gateway/hooks/useGatewayTranslation";

export type ApiKeyStepProps = {
  status: ReturnType<typeof getSetupStepStatus>;
  onCreateKey: () => void;
  onSkipKey: () => void;
};

export function ApiKeyStep({
  status,
  onCreateKey,
  onSkipKey,
}: ApiKeyStepProps) {
  const { t } = useGatewayTranslation();
  return (
    <Stepper
      number={5}
      title={t("createYourOwnKey", { defaultValue: "Create your own key" })}
      status={status}
      isCollapsible={false}
      size="md"
      description={t("apiKeyStepDescription", {
        defaultValue:
          "Use it in Claude Code, Codex, OpenCode, or your own apps to send your first request.",
      })}
    >
      {status === "current" ? (
        <div className="flex items-center gap-2 pt-1">
          <Button
            text={t("createKey", { defaultValue: "Create key" })}
            icon={Plus}
            onClick={onCreateKey}
          />
          <Button
            text={t("skipForNow", { defaultValue: "Skip for now" })}
            variant="secondary"
            onClick={onSkipKey}
          />
        </div>
      ) : null}
    </Stepper>
  );
}
