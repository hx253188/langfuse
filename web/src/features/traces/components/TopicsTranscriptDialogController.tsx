import { type ReactNode } from "react";
import { useTranslation } from "react-i18next";

import { Banner } from "@/src/components/design-system/Banner/Banner";
import { Codeblock } from "@/src/components/design-system/Codeblock/Codeblock";
import { Dialog } from "@/src/components/design-system/Dialog/Dialog";
import { DialogController } from "@/src/components/design-system/DialogController/DialogController";
import { useLangfuseV4WriteMode } from "@/src/features/organizations/hooks";
import { useCanViewTopics } from "@/src/features/topics/topicsAccess";
import { type TranscriptSource } from "@/src/features/traces/components/InternalTranscriptDialogController";
import { useTopicsTranscript } from "@/src/features/traces/hooks/useTopicsTranscript";

export function TopicsTranscriptDialogController({
  children,
  ...source
}: TranscriptSource & {
  children: (control: { openDialog: (() => void) | undefined }) => ReactNode;
}) {
  const { t } = useTranslation("traces");
  const canViewTopics = useCanViewTopics(source.projectId);
  const v4WriteMode = useLangfuseV4WriteMode();

  if (!canViewTopics || !v4WriteMode || v4WriteMode === "legacy") {
    return children({ openDialog: undefined });
  }

  return (
    <DialogController<TranscriptSource>
      renderDialog={({ state }) => (
        <Dialog
          title={t("dialogs.topicsTranscript", {
            defaultValue: "Topics transcript",
          })}
          size="lg"
          closeOnInteractionOutside
          noCapture
        >
          <Dialog.Body>
            <div className="flex flex-col gap-4">
              <TopicsTranscriptInspector {...state} />
            </div>
          </Dialog.Body>
        </Dialog>
      )}
    >
      {({ openDialog }) => children({ openDialog: () => openDialog(source) })}
    </DialogController>
  );
}

function TopicsTranscriptInspector(source: TranscriptSource) {
  const { t } = useTranslation("traces");
  const query = useTopicsTranscript(source);

  if (query.error) {
    return (
      <Banner variant="error">
        <p className="break-words">{query.error.message}</p>
      </Banner>
    );
  }
  if (!query.data)
    return (
      <p className="text-xs">
        {t("dialogs.loadingTranscript", {
          defaultValue: "Loading transcript…",
        })}
      </p>
    );
  if (query.data.tooLarge) {
    return (
      <Banner variant="warning">
        {t("dialogs.topicsTooLarge", {
          defaultValue:
            "Topics does not process this trace because it exceeds the Topics trace size limit.",
        })}
      </Banner>
    );
  }
  if (query.data.text === null) {
    return (
      <p className="text-muted-foreground text-xs">
        {t("dialogs.noTopicsTranscript", {
          defaultValue: "No Topics transcript available for this trace.",
        })}
      </p>
    );
  }

  return (
    <>
      {!query.data.hasContent && (
        <Banner variant="warning">
          {t("dialogs.topicsInsufficient", {
            defaultValue:
              "Topics skips this trace as insufficient input because the transcript has no message content.",
          })}
        </Banner>
      )}
      <Codeblock
        label={t("dialogs.topicsTranscript", {
          defaultValue: "Topics transcript",
        })}
        language={{
          value: "text",
          label: t("dialogs.summarizerInput", {
            defaultValue: "Summarizer input",
          }),
        }}
        value={query.data.text}
      />
    </>
  );
}
