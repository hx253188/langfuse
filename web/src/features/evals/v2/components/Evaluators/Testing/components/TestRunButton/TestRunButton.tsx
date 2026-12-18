import { Play } from "@langfuse/icons";
import { useTranslation } from "react-i18next";

import { Button } from "@/src/components/design-system/Button/Button";
import { DisabledActionTooltip } from "@/src/components/design-system/DisabledActionTooltip/DisabledActionTooltip";
import { Tooltip } from "@/src/components/design-system/Tooltip/Tooltip";

/** Starts a test run for the evaluator's currently selected sample. */
export function TestRunButton({
  isPending,
  onRun,
  disabledReason,
  label,
  showIcon = true,
}: {
  isPending: boolean;
  onRun: () => void;
  disabledReason: string | null;
  label?: string;
  showIcon?: boolean;
}) {
  const { t } = useTranslation("evals");
  const resolvedLabel =
    label ??
    t("runTestOnThisSample", { defaultValue: "Run test on this sample" });
  const enabledHint = t("evaluatorRunHint", {
    defaultValue: "Run the evaluator on the selected sample",
  });
  const button = (
    <Button
      type="button"
      variant="outline"
      size="sm"
      loading={isPending}
      disabled={Boolean(disabledReason)}
      onClick={onRun}
      text={resolvedLabel}
      icon={showIcon ? Play : undefined}
    />
  );

  if (disabledReason) {
    return (
      <DisabledActionTooltip label={disabledReason}>
        {button}
      </DisabledActionTooltip>
    );
  }

  return (
    <Tooltip label={enabledHint}>
      {({ getTriggerProps }) => (
        <span {...getTriggerProps()} className="inline-flex">
          {button}
        </span>
      )}
    </Tooltip>
  );
}
