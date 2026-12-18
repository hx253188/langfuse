import {
  Stepper,
  type RichDescription,
} from "@/src/components/design-system/Stepper/Stepper";
import {
  TeamInviteForm,
  type TeamInviteFormProps,
} from "@/src/features/ai-gateway/components/GatewaySetupPage/components/GatewaySetupGuide/components/TeamInviteStep/components/TeamInviteForm/TeamInviteForm";
import { TEAM_NOTIFY_COPY } from "@/src/features/ai-gateway/constants/gatewayTeamInvites";
import type { getSetupStepStatus } from "@/src/features/ai-gateway/components/GatewaySetupPage/components/GatewaySetupGuide/fns/getSetupStepStatus";
import { useGatewayTranslation } from "@/src/features/ai-gateway/hooks/useGatewayTranslation";

export type TeamInviteStepProps = TeamInviteFormProps & {
  status: ReturnType<typeof getSetupStepStatus>;
};

function teamInviteDescription(
  status: TeamInviteStepProps["status"],
  t: ReturnType<typeof useGatewayTranslation>["t"],
): RichDescription {
  const description = t("teamNotifyDescription", {
    defaultValue: TEAM_NOTIFY_COPY.description,
  });
  if (status !== "current") return description;
  return [
    { type: "text", text: `${description} ` },
    {
      type: "link",
      text: t("aboutRoles", { defaultValue: "About roles" }),
      href: TEAM_NOTIFY_COPY.rolesDocsUrl,
    },
  ];
}

export function TeamInviteStep({ status, ...formProps }: TeamInviteStepProps) {
  const { t } = useGatewayTranslation();
  return (
    <Stepper
      number={4}
      title={t("teamNotifyTitle", { defaultValue: TEAM_NOTIFY_COPY.title })}
      status={status}
      isCollapsible={false}
      size="md"
      description={teamInviteDescription(status, t)}
    >
      {status === "current" ? <TeamInviteForm {...formProps} /> : null}
    </Stepper>
  );
}
