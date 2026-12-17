import type { useGatewayTranslation } from "@/src/features/ai-gateway/hooks/useGatewayTranslation";
import { showSuccessToast } from "@/src/features/notifications/showSuccessToast";
import { showToast } from "@/src/features/notifications/showToast";
import type { RouterOutputs } from "@/src/utils/api";

/** The server silently skips the caller's own address, and members it cannot email. */
export function showInviteOutcome(
  t: ReturnType<typeof useGatewayTranslation>["t"],
  { invitedCount, notifiedCount }: RouterOutputs["aiGateway"]["inviteTeam"],
) {
  if (invitedCount + notifiedCount === 0) {
    showToast({
      type: "INFO",
      analytics: { operation: "aiGateway.inviteTeam" },
      title: t("teamNotifyNobodyTitle", {
        defaultValue:
          "Nobody was notified: the addresses you entered get no email.",
      }),
    });
    return;
  }
  showSuccessToast({
    operation: "aiGateway.inviteTeam",
    title: t("teamNotifySentTitle", { defaultValue: "Team notified" }),
    description:
      invitedCount > 0
        ? t("teamNotifyInvitedDescription", {
            defaultValue:
              "New people can create gateway keys once they join the organization.",
          })
        : t("teamNotifySentDescription", {
            defaultValue: "Members can now create their own gateway keys.",
          }),
  });
}
