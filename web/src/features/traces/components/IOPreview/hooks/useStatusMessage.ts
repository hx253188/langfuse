import { useMemo } from "react";
import { useTranslation } from "react-i18next";
import {
  getStatusMessagePresentation,
  parseStructuredStatusMessage,
  type ObservationStatusMessage,
} from "../components/statusMessagePresentation";

export function useStatusMessage(status: ObservationStatusMessage | undefined) {
  const { t } = useTranslation("traces");
  const statusPresentation = status
    ? getStatusMessagePresentation(status.level, t)
    : undefined;
  const message = status?.message;
  const parsedStatusMessage = useMemo(() => {
    if (message === undefined) return undefined;
    return parseStructuredStatusMessage(message);
  }, [message]);

  return { statusPresentation, parsedStatusMessage };
}
