import { type MutationStatus } from "@tanstack/react-query";

import { InlineButton } from "@/src/components/design-system/InlineButton/InlineButton";
import { cn } from "@/src/utils/tailwind";
import { useGatewayTranslation } from "@/src/features/ai-gateway/hooks/useGatewayTranslation";
import {
  ConnectionTestDetails,
  type ConnectionTestFailure,
} from "@/src/features/ai-gateway/components/ConnectionTestStatus/components/ConnectionTestDetails/ConnectionTestDetails";

export type { ConnectionTestFailure };

const STATUS_DISPLAY = {
  pending: {
    labelKey: "connectionTestPending",
    text: "text-muted-foreground",
    dot: "bg-muted-foreground animate-pulse",
  },
  success: {
    labelKey: "connectionTestSuccess",
    text: "text-dark-green",
    dot: "bg-dark-green",
  },
  error: {
    labelKey: "connectionTestFailed",
    text: "text-dark-red",
    dot: "bg-destructive",
  },
} satisfies Record<
  TestStatus,
  {
    labelKey:
      | "connectionTestPending"
      | "connectionTestSuccess"
      | "connectionTestFailed";
    text: string;
    dot: string;
  }
>;

/** Left of the dialog footer actions on wide screens, above them when they stack on narrow ones. */
export function ConnectionTestStatus({
  status,
  failure,
}: ConnectionTestStatusProps) {
  const { t } = useGatewayTranslation();
  const display = STATUS_DISPLAY[status];
  return (
    <div className="order-last mb-2 flex items-center gap-3 self-center sm:order-none sm:mr-auto sm:mb-0">
      {/* `leading-none` shrinks the line box to the glyphs, so centring the dot on it does not depend on the font's x-height. */}
      <span
        role="status"
        className={cn(
          "flex items-center gap-2 text-sm leading-none",
          display.text,
        )}
      >
        <span
          className={cn("size-2 shrink-0 rounded-full", display.dot)}
          aria-hidden
        />
        {t(display.labelKey)}
      </span>
      {failure ? (
        <ConnectionTestDetails failure={failure}>
          {({ getTriggerProps, isOpen }) => (
            <span className="inline-flex" {...getTriggerProps()}>
              <InlineButton
                text={
                  isOpen
                    ? t("connectionTestHideDetails", {
                        defaultValue: "Hide details",
                      })
                    : t("connectionTestShowDetails", {
                        defaultValue: "Show details",
                      })
                }
                aria-expanded={isOpen}
                aria-haspopup="dialog"
              />
            </span>
          )}
        </ConnectionTestDetails>
      ) : null}
    </div>
  );
}

type ConnectionTestStatusProps = {
  status: TestStatus;
  /** Shown behind a "Show details" link when the test failed. */
  failure?: ConnectionTestFailure;
};

type TestStatus = Exclude<MutationStatus, "idle">;
