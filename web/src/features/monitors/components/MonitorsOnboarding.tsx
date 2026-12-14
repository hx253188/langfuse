import { Github, Plus, Slack, Webhook } from "@langfuse/icons";
import { SiPagerduty } from "@langfuse/icons/si";
import { useTranslation } from "react-i18next";
import { DropdownIndicator } from "@/src/components/design-system/DropdownIndicator/DropdownIndicator";

import { ActionButton } from "@/src/components/ActionButton";
import { Button } from "@/src/components/ui/button";
import { SplashScreen } from "@/src/components/ui/SplashScreen";
import { NewMonitorAutomationDialogController } from "@/src/features/monitors/automations/NewMonitorAutomationDialogController";
import { useHasProjectAccess } from "@/src/features/rbac/utils/checkProjectAccess";
import { type ActionTypes } from "@langfuse/shared";

/** OnboardingChannel describes one notification-channel CTA shown in step 1 of the splash. */
type OnboardingChannel = {
  actionType: ActionTypes;
  label: string;
  icon: React.ReactNode;
};

/** channels enumerates the notification channels presented to a first-time user. */
const channels: OnboardingChannel[] = [
  {
    actionType: "SLACK",
    label: "Connect Slack",
    icon: <Slack size="base" aria-hidden="true" />,
  },
  {
    actionType: "WEBHOOK",
    label: "Connect Webhooks",
    icon: <Webhook size="base" aria-hidden="true" />,
  },
  {
    actionType: "GITHUB_DISPATCH",
    label: "Connect Github Actions",
    icon: <Github size="base" aria-hidden="true" />,
  },
  {
    actionType: "PAGERDUTY",
    label: "Connect PagerDuty",
    icon: <SiPagerduty size="base" aria-hidden="true" />,
  },
];

/** channelLabelKeys maps each onboarding channel's action type to its catalog key. */
const channelLabelKeys = {
  SLACK: "connectSlack",
  WEBHOOK: "connectWebhooks",
  GITHUB_DISPATCH: "connectGithubActions",
  PAGERDUTY: "connectPagerDuty",
} as const satisfies Record<ActionTypes, string>;

/** MonitorsOnboarding renders the splash shown on /monitors when the project has no monitors yet. */
export function MonitorsOnboarding({
  projectId,
  hasCUDAccess,
}: {
  projectId: string;
  hasCUDAccess: boolean;
}) {
  const { t } = useTranslation("monitors");

  return (
    <div className="mx-auto w-full max-w-xl pt-12">
      <SplashScreen
        title={t("onboardingTitle", {
          defaultValue: "Catch issues before they impact your users",
        })}
        description={t("onboardingDescription", {
          defaultValue:
            "Get notified when cost, quality, latency, or other key metrics move outside of expected ranges.",
        })}
        steps={[
          {
            title: t("onboardingStep1Title", {
              defaultValue: "Choose where alerts should go",
            }),
            description: t("onboardingStep1Description", {
              defaultValue:
                "Send alerts to Slack, Webhooks, GitHub Actions, or PagerDuty so your team and your workflows can respond automatically.",
            }),
            content: (
              <ChannelButtons projectId={projectId} channels={channels} />
            ),
          },
          {
            title: t("onboardingStep2Title", {
              defaultValue: "Decide what to monitor",
            }),
            description: t("onboardingStep2Description", {
              defaultValue:
                "Create alerts for sudden cost spikes, quality drops, latency changes, or other important changes.",
            }),
            content: (
              <ActionButton
                hasAccess={hasCUDAccess}
                icon={<Plus size="base" aria-hidden="true" />}
                href={`/project/${projectId}/alerts/new`}
                variant="default"
                size="lg"
              >
                {t("createAlert", { defaultValue: "Create Alert" })}
              </ActionButton>
            ),
          },
        ]}
      />
    </div>
  );
}

/** ChannelButtons opens the new automation dialog locked to the chosen channel. */
function ChannelButtons({
  projectId,
  channels,
}: {
  projectId: string;
  channels: OnboardingChannel[];
}) {
  const { t } = useTranslation("monitors");
  const hasAutomationAccess = useHasProjectAccess({
    projectId,
    scope: "automations:CUD",
  });

  return (
    <NewMonitorAutomationDialogController projectId={projectId}>
      {({ openDialog }) => (
        <div className="flex flex-col gap-2">
          {channels.map((channel) => (
            <Button
              key={channel.actionType}
              variant="outline"
              size="lg"
              className="w-full justify-between gap-2 px-6 py-5"
              disabled={!hasAutomationAccess}
              onClick={() => openDialog({ actionType: channel.actionType })}
            >
              <span className="flex items-center gap-2">
                {channel.icon}
                {t(channelLabelKeys[channel.actionType], {
                  defaultValue: channel.label,
                })}
              </span>
              <DropdownIndicator direction="right" />
            </Button>
          ))}
        </div>
      )}
    </NewMonitorAutomationDialogController>
  );
}
