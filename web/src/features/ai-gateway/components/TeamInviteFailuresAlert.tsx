import { useGatewayTranslation } from "@/src/features/ai-gateway/hooks/useGatewayTranslation";
import { Banner } from "@/src/components/design-system/Banner/Banner";
import type { TeamInviteFailure } from "@/src/features/ai-gateway/types/teamInviteFailure";

export type TeamInviteFailuresAlertProps = {
  failures: TeamInviteFailure[];
};

export function TeamInviteFailuresAlert({
  failures,
}: TeamInviteFailuresAlertProps) {
  const { t } = useGatewayTranslation();
  return (
    <Banner
      variant="error"
      title={t("teamInvitationsNotSent", {
        defaultValue: "Some invitations were not sent",
      })}
    >
      <ul className="ph-no-capture">
        {failures.map((failure) => (
          <li key={failure.email}>
            {failure.email}: {failure.message}
          </li>
        ))}
      </ul>
    </Banner>
  );
}
