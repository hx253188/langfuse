/* eslint-disable @typescript-eslint/no-use-before-define */
import Header from "@/src/components/layouts/header";
import { ApiKeyList } from "@/src/features/public-api/components/ApiKeyList";
import { DeleteProjectDialogController } from "@/src/features/projects/components/DeleteProjectDialogController/DeleteProjectDialogController";
import { HostNameProject } from "@/src/features/projects/components/HostNameProject";
import RenameProject from "@/src/features/projects/components/RenameProject";
import { Button } from "@/src/components/ui/button";
import Link from "next/link";
import { LlmApiKeyList } from "@/src/features/public-api/components/LlmApiKeyList";
import { PagedSettingsContainer } from "@/src/components/PagedSettingsContainer";
import { useQueryProject } from "@/src/features/projects/hooks";
import { ConnectedMembershipInvitesSettingsTable } from "@/src/features/rbac/components/MembershipInvitesSettingsTable/ConnectedMembershipInvitesSettingsTable";
import { ConnectedMembersSettingsTable } from "@/src/features/rbac/components/MembersSettingsTable/ConnectedMembersSettingsTable";
import { useHasProjectAccess } from "@/src/features/rbac/utils/checkProjectAccess";
import { useHasOrganizationAccess } from "@/src/features/rbac/utils/checkOrganizationAccess";
import { JSONView } from "@/src/components/ui/CodeJsonViewer";
import { PostHogLogo } from "@/src/components/PostHogLogo";
import { MixpanelLogo } from "@/src/components/MixpanelLogo";
import { Card } from "@/src/components/ui/card";
import { TransferProjectDialogController } from "@/src/features/projects/components/TransferProjectDialogController";
import { useHasEntitlement } from "@/src/features/entitlements/hooks";
import { useRouter } from "next/router";
import { SettingsDangerZone } from "@/src/components/SettingsDangerZone";
import { ActionButton } from "@/src/components/ActionButton";
import { Webhook } from "@langfuse/icons";
import { BatchExportsSettingsPage } from "@/src/features/batch-exports/components/BatchExportsSettingsPage";
import { BatchActionsSettingsPage } from "@/src/features/batch-actions/components/BatchActionsSettingsPage";
import { AuditLogsSettingsPage } from "@/src/ee/features/audit-log-viewer/AuditLogsSettingsPage";
import { ModelsSettings } from "@/src/features/models/components/ModelsSettings";
import ConfigureRetention from "@/src/features/projects/components/ConfigureRetention";
import ContainerPage from "@/src/components/layouts/ContainerPage";
import { default as ProtectedLabelsSettings } from "@/src/features/prompts/components/ProtectedLabelsSettings";
import { SiSlack } from "@langfuse/icons/si";
import { ScoreConfigSettings } from "@/src/features/score-configs/components/ScoreConfigSettings";
import { env } from "@/src/env.mjs";
import { PersonalNotificationSettings } from "@/src/features/notifications/components/PersonalNotificationSettings";
import { ProjectNotificationChannels } from "@/src/features/notifications/components/ProjectNotificationChannels";
import useSessionStorage from "@/src/components/useSessionStorage";
import { useWebCallouts } from "@/src/features/web-callouts/useWebCallouts";
import { DeveloperToolsSettings } from "@/src/features/developer-tools/components/DeveloperToolsSettings";
import { useV4UpgradeUiFlag } from "@/src/features/v4-migration/useV4UpgradeUiEnabled";
import { api } from "@/src/utils/api";
import { IntegrationCardHeader } from "@/src/features/projects/components/IntegrationCardHeader/IntegrationCardHeader";
import { usePostHogIntegration } from "@/src/features/posthog-integration/usePostHogIntegration";
import { useMixpanelIntegration } from "@/src/features/mixpanel-integration/useMixpanelIntegration";
import { useBlobStorageIntegration } from "@/src/features/blobstorage-integration/useBlobStorageIntegration";
import { useExternalMediaStorage } from "@/src/ee/features/external-media-storage/useExternalMediaStorage";
import { ExternalMediaStorageIntegrationCard } from "@/src/ee/features/external-media-storage/components/ExternalMediaStorageIntegrationCard/ExternalMediaStorageIntegrationCard";
import { useSlackIntegration } from "@/src/features/slack/hooks/useSlackIntegration";
import { ProjectGroupsSettings } from "@/src/features/groups/components/ProjectGroupsSettings";
import { useTranslation } from "react-i18next";
import { type TFunction } from "i18next";

type ProjectSettingsPageEntry = {
  title: string;
  slug: string;
  show?: boolean | (() => boolean);
  cmdKKeywords?: string[];
} & ({ content: React.ReactNode } | { href: string });

export function useProjectSettingsPages(): ProjectSettingsPageEntry[] {
  const { t } = useTranslation("settings");
  const router = useRouter();
  const { project, organization } = useQueryProject();
  const showBillingSettings = useHasEntitlement("cloud-billing");
  const showRetentionSettings = useHasEntitlement("data-retention");
  const showProtectedLabelsSettings = useHasEntitlement(
    "prompt-protected-labels",
  );
  const showProjectNotificationChannels = useHasProjectAccess({
    projectId: project?.id,
    scope: "automations:CUD",
  });
  const showScoreConfigSettings = useHasProjectAccess({
    projectId: project?.id,
    scope: "scoreConfigs:read",
  });
  const showV4Migration = useV4UpgradeUiFlag();
  const canReadGroups = useHasProjectAccess({
    projectId: project?.id,
    scope: "projectGroups:read",
  });
  const showGroups = canReadGroups;
  if (!project || !organization || !router.query.projectId) {
    return [];
  }

  return getProjectSettingsPages({
    project,
    organization,
    showBillingSettings,
    showRetentionSettings,
    showLLMConnectionsSettings: true,
    showProtectedLabelsSettings,
    showProjectNotificationChannels,
    showScoreConfigSettings,
    showV4Migration,
    showGroups,
    t,
  });
}

const getProjectSettingsPages = ({
  project,
  organization,
  showBillingSettings,
  showRetentionSettings,
  showLLMConnectionsSettings,
  showProtectedLabelsSettings,
  showProjectNotificationChannels,
  showScoreConfigSettings,
  showV4Migration,
  showGroups,
  t,
}: {
  project: { id: string; name: string; metadata: Record<string, unknown> };
  organization: { id: string; name: string; metadata: Record<string, unknown> };
  showBillingSettings: boolean;
  showRetentionSettings: boolean;
  showLLMConnectionsSettings: boolean;
  showProtectedLabelsSettings: boolean;
  showProjectNotificationChannels: boolean;
  showScoreConfigSettings: boolean;
  showV4Migration: boolean;
  showGroups: boolean;
  t: TFunction<"settings">;
}): ProjectSettingsPageEntry[] => [
  {
    title: t("General", { defaultValue: "General" }),
    slug: "index",
    cmdKKeywords: ["name", "id", "delete", "transfer", "ownership"],
    content: (
      <div className="flex flex-col gap-6">
        <HostNameProject />
        <RenameProject />
        {showRetentionSettings && <ConfigureRetention />}
        <div>
          <Header
            title={t("Debug Information", {
              defaultValue: "Debug Information",
            })}
          />
          <Card className="mb-4 p-3">
            <JSONView
              title={t("Metadata", { defaultValue: "Metadata" })}
              json={{
                project: {
                  name: project.name,
                  id: project.id,
                  ...project.metadata,
                },
                org: {
                  name: organization.name,
                  id: organization.id,
                  ...organization.metadata,
                },
                ...(env.NEXT_PUBLIC_LANGFUSE_CLOUD_REGION && {
                  cloudRegion: env.NEXT_PUBLIC_LANGFUSE_CLOUD_REGION,
                }),
              }}
              borderless
            />
          </Card>
        </div>
        <SettingsDangerZone
          items={[
            {
              title: t("transferOwnershipTitle", {
                defaultValue: "Transfer ownership",
              }),
              description: t("transferOwnershipDescription", {
                defaultValue:
                  "Transfer this project to another organization where you have the ability to create projects.",
              }),
              button: (
                <TransferProjectDialogController
                  project={project}
                  organization={organization}
                >
                  {({ disabled, openDialog }) => (
                    <Button
                      variant="destructive-secondary"
                      disabled={disabled !== undefined}
                      onClick={openDialog}
                    >
                      {t("transferProject", {
                        defaultValue: "Transfer Project",
                      })}
                    </Button>
                  )}
                </TransferProjectDialogController>
              ),
            },
            {
              title: t("deleteProjectTitle", {
                defaultValue: "Delete this project",
              }),
              description: t("deleteProjectDescription", {
                defaultValue:
                  "Once you delete a project, there is no going back. Deletion time scales with project size and can take multiple days for very large projects.",
              }),
              button: (
                <DeleteProjectDialogController>
                  {({ hasAccess, openDialog }) => (
                    <Button
                      variant="destructive-secondary"
                      disabled={!hasAccess}
                      onClick={openDialog}
                    >
                      {t("deleteProject", { defaultValue: "Delete Project" })}
                    </Button>
                  )}
                </DeleteProjectDialogController>
              ),
            },
          ]}
        />
      </div>
    ),
  },
  {
    title: t("API Keys", { defaultValue: "API Keys" }),
    slug: "api-keys",
    cmdKKeywords: ["auth", "public key", "secret key"],
    content: (
      <div className="flex flex-col gap-6">
        <ApiKeyList entityId={project.id} scope="project" />
      </div>
    ),
  },
  {
    title: t("MCP & CLI", { defaultValue: "MCP & CLI" }),
    slug: "developer-tools",
    cmdKKeywords: [
      "mcp",
      "cli",
      "skill",
      "agent",
      "model context protocol",
      "command line",
      "claude code",
      "cursor",
    ],
    content: <DeveloperToolsSettings projectId={project.id} />,
  },
  {
    title: t("LLM Connections", { defaultValue: "LLM Connections" }),
    slug: "llm-connections",
    cmdKKeywords: [
      "llm",
      "provider",
      "openai",
      "anthropic",
      "azure",
      "playground",
      "evaluation",
      "endpoint",
      "api",
    ],
    content: (
      <div className="flex flex-col gap-6">
        <LlmApiKeyList
          projectId={project.id}
          projectName={project.name}
          organizationId={organization.id}
          organizationName={organization.name}
        />
      </div>
    ),
    show: showLLMConnectionsSettings,
  },
  {
    title: t("Model Definitions", { defaultValue: "Model Definitions" }),
    slug: "models",
    cmdKKeywords: ["cost", "token"],
    content: <ModelsSettings projectId={project.id} />,
  },
  {
    title: t("Protected Labels", { defaultValue: "Protected Labels" }),
    slug: "protected-prompt-labels",
    cmdKKeywords: ["prompt", "skill", "label", "protect", "lock"],
    content: <ProtectedLabelsSettings projectId={project.id} />,
    show: showProtectedLabelsSettings,
  },
  {
    title: t("Scores Configs", { defaultValue: "Scores Configs" }),
    slug: "scores",
    cmdKKeywords: ["config"],
    content: <ScoreConfigSettings projectId={project.id} />,
    show: showScoreConfigSettings,
  },
  {
    title: t("Members", { defaultValue: "Members" }),
    slug: "members",
    cmdKKeywords: ["invite", "user"],
    content: (
      <ProjectMembersSettings
        orgId={organization.id}
        project={{ id: project.id, name: project.name }}
      />
    ),
  },
  {
    title: t("Groups", { defaultValue: "Groups" }),
    slug: "groups",
    cmdKKeywords: ["scim", "groups", "okta", "entra", "idp"],
    content: <ProjectGroupsSettings projectId={project.id} />,
    show: showGroups,
  },
  {
    title: t("Integrations", { defaultValue: "Integrations" }),
    slug: "integrations",
    cmdKKeywords: ["posthog", "mixpanel", "analytics", "callback", "webhook"],
    content: <Integrations projectId={project.id} />,
  },
  {
    title: t("Exports", { defaultValue: "Exports" }),
    slug: "exports",
    cmdKKeywords: ["csv", "download", "json", "batch"],
    content: <BatchExportsSettingsPage projectId={project.id} />,
  },
  {
    title: t("Batch Actions", { defaultValue: "Batch Actions" }),
    slug: "batch-actions",
    cmdKKeywords: ["bulk", "batch", "action", "dataset", "delete"],
    content: <BatchActionsSettingsPage projectId={project.id} />,
  },
  {
    title: t("Audit Logs", { defaultValue: "Audit Logs" }),
    slug: "audit-logs",
    cmdKKeywords: ["trail"],
    content: <AuditLogsSettingsPage projectId={project.id} />,
  },
  {
    title: t("Notifications", { defaultValue: "Notifications" }),
    slug: "notifications",
    cmdKKeywords: ["inbox", "email", "mention", "alert", "slack", "webhook"],
    content: (
      <div className="flex flex-col gap-6">
        <PersonalNotificationSettings />
        {showProjectNotificationChannels && (
          <ProjectNotificationChannels projectId={project.id} />
        )}
      </div>
    ),
  },
  {
    title: t("Billing", { defaultValue: "Billing" }),
    slug: "billing",
    href: `/organization/${organization.id}/settings/billing`,
    show: showBillingSettings,
  },
  {
    title: t("Organization Settings", {
      defaultValue: "Organization Settings",
    }),
    slug: "organization",
    href: `/organization/${organization.id}/settings`,
  },
  {
    title: t("V4 migration", { defaultValue: "V4 migration" }),
    slug: "v4-migration",
    href: "/v4-migration",
    show: showV4Migration,
  },
];

export default function ProjectSettingsPage() {
  const { t } = useTranslation("settings");
  const { project, organization } = useQueryProject();
  const router = useRouter();
  const pages = useProjectSettingsPages();

  if (!project || !organization) {
    return (
      <ContainerPage
        headerProps={{
          title: t("Project Settings", { defaultValue: "Project Settings" }),
        }}
      >
        <div className="flex h-3/4 min-h-36 w-full items-center justify-center rounded-md">
          <div className="bg-skeleton h-full w-full rounded-md" />
        </div>
      </ContainerPage>
    );
  }

  return (
    <ContainerPage
      headerProps={{
        title: t("Project Settings", { defaultValue: "Project Settings" }),
      }}
    >
      <PagedSettingsContainer
        activeSlug={router.query.page as string | undefined}
        pages={pages}
      />
    </ContainerPage>
  );
}

function ProjectMembersSettings({
  orgId,
  project,
}: {
  orgId: string;
  project: { id: string; name: string };
}) {
  const { t } = useTranslation("settings");
  const [invitesPagination, setInvitesPagination] = useSessionStorage(
    `projectInvites_${project.id}_pagination`,
    { pageIndex: 0, pageSize: 10 },
  );

  const hasOrgViewAccess = useHasOrganizationAccess({
    organizationId: orgId,
    scope: "organizationMembers:read",
  });

  const hasProjectViewAccess =
    useHasProjectAccess({
      projectId: project.id,
      scope: "projectMembers:read",
    }) || hasOrgViewAccess;

  const membershipInvites = api.members.allInvitesFromProject.useQuery(
    {
      projectId: project.id,
      page: invitesPagination.pageIndex,
      limit: invitesPagination.pageSize,
    },
    { enabled: hasProjectViewAccess },
  );

  return (
    <div className="flex flex-col gap-6">
      <div>
        <Header
          title={t("Project Members", { defaultValue: "Project Members" })}
        />
        <ConnectedMembersSettingsTable orgId={orgId} project={project} />
      </div>
      {hasProjectViewAccess && (
        <div
          className={
            membershipInvites.data?.totalCount === 0 ? "hidden" : undefined
          }
        >
          <Header
            title={t("Membership Invites", {
              defaultValue: "Membership Invites",
            })}
          />
          <ConnectedMembershipInvitesSettingsTable
            orgId={orgId}
            projectId={project.id}
            query={membershipInvites}
            paginationState={invitesPagination}
            setPaginationState={setInvitesPagination}
          />
        </div>
      )}
    </div>
  );
}

const Integrations = (props: { projectId: string }) => {
  const { t } = useTranslation("settings");
  const hasAccess = useHasProjectAccess({
    projectId: props.projectId,
    scope: "integrations:CRUD",
  });

  // Hide toast errors on integration screen. Error will appear inside integration
  const silentError = { silentAllErrors: true };
  const posthog = usePostHogIntegration(props.projectId, silentError);
  const mixpanel = useMixpanelIntegration(props.projectId, silentError);
  const blobStorage = useBlobStorageIntegration(props.projectId, silentError);
  const externalMediaStorage = useExternalMediaStorage(
    props.projectId,
    silentError,
  );
  const slack = useSlackIntegration(props.projectId, silentError);
  const webCallouts = useWebCallouts(props.projectId, silentError);

  return (
    <div>
      <Header title={t("Integrations", { defaultValue: "Integrations" })} />
      <div className="space-y-6">
        <Card className="p-3">
          <IntegrationCardHeader
            status={posthog.isConfigured ? posthog.status : undefined}
            isLoading={posthog.query.isLoading}
            hasAccess={hasAccess}
          >
            <PostHogLogo className="text-foreground w-40" />
          </IntegrationCardHeader>
          <p className="text-primary mb-4 text-sm">
            {t("posthogIntegrationDescription", {
              defaultValue:
                "We have teamed up with PostHog (OSS product analytics) to make Langfuse Events/Metrics available in your Posthog Dashboards.",
            })}
          </p>
          <div className="flex items-center gap-2">
            <ActionButton
              variant="secondary"
              hasAccess={hasAccess}
              href={`/project/${props.projectId}/settings/integrations/posthog`}
            >
              {t("configure", { defaultValue: "Configure" })}
            </ActionButton>
            <Button asChild variant="ghost">
              <Link
                href="https://langfuse.com/integrations/analytics/posthog"
                target="_blank"
              >
                {t("integrationDocs", { defaultValue: "Integration Docs ↗" })}
              </Link>
            </Button>
          </div>
        </Card>

        <Card className="p-3">
          <IntegrationCardHeader
            status={mixpanel.isConfigured ? mixpanel.status : undefined}
            isLoading={mixpanel.query.isLoading}
            hasAccess={hasAccess}
          >
            <MixpanelLogo className="text-foreground w-20" />
          </IntegrationCardHeader>
          <p className="text-primary mb-4 text-sm">
            {t("mixpanelIntegrationDescription", {
              defaultValue:
                "Integrate with Mixpanel to sync your Langfuse traces, generations, and scores for advanced product analytics and insights.",
            })}
          </p>
          <div className="flex items-center gap-2">
            <ActionButton
              variant="secondary"
              hasAccess={hasAccess}
              href={`/project/${props.projectId}/settings/integrations/mixpanel`}
            >
              {t("configure", { defaultValue: "Configure" })}
            </ActionButton>
            <Button asChild variant="ghost">
              <Link
                href="https://langfuse.com/integrations/analytics/mixpanel"
                target="_blank"
              >
                {t("integrationDocs", { defaultValue: "Integration Docs ↗" })}
              </Link>
            </Button>
          </div>
        </Card>

        <Card className="p-3">
          <IntegrationCardHeader
            status={blobStorage.status}
            isLoading={blobStorage.query.isLoading}
            hasAccess={hasAccess}
          >
            <span className="font-bold">Blob Storage</span>
          </IntegrationCardHeader>
          <p className="text-primary mb-4 text-sm">
            {t("blobStorageIntegrationDescription", {
              defaultValue:
                "Configure scheduled exports of your trace data to S3 compatible storages, Azure Blob Storage, or Google Cloud Storage. Set up a scheduled export to your own storage for data analysis or backup purposes.",
            })}
          </p>
          <div className="flex items-center gap-2">
            <ActionButton
              variant="secondary"
              hasAccess={hasAccess}
              // An existing integration stays reachable after a downgrade so
              // its status is visible and it can be deleted.
              hasEntitlement={
                blobStorage.hasEntitlement ||
                Boolean(blobStorage.query.data?.config)
              }
              href={`/project/${props.projectId}/settings/integrations/blobstorage`}
            >
              {t("configure", { defaultValue: "Configure" })}
            </ActionButton>
            <Button asChild variant="ghost">
              <Link
                href="https://langfuse.com/docs/query-traces#blob-storage"
                target="_blank"
              >
                {t("integrationDocs", { defaultValue: "Integration Docs ↗" })}
              </Link>
            </Button>
          </div>
        </Card>

        <ExternalMediaStorageIntegrationCard
          projectId={props.projectId}
          hasAccess={hasAccess}
          hasEntitlement={
            externalMediaStorage.isFeatureEnabled ||
            externalMediaStorage.featureAvailability.isPending
          }
          isLoading={
            externalMediaStorage.featureAvailability.isPending ||
            externalMediaStorage.query.isLoading
          }
          status={externalMediaStorage.status}
        />

        <Card className="p-3">
          <IntegrationCardHeader
            status={slack.isConfigured ? slack.status : undefined}
            isLoading={slack.query.isLoading}
            hasAccess={hasAccess}
          >
            <SiSlack size="lg" color="foreground" />
            <span className="font-bold">Slack</span>
          </IntegrationCardHeader>
          <p className="text-primary mb-4 text-sm">
            {t("slackIntegrationDescription", {
              defaultValue:
                "Connect a Slack workspace and create channel automations to receive Langfuse alerts natively in Slack.",
            })}
          </p>
          <div className="flex items-center gap-2">
            <ActionButton
              variant="secondary"
              hasAccess={hasAccess}
              href={`/project/${props.projectId}/settings/integrations/slack`}
            >
              {t("configure", { defaultValue: "Configure" })}
            </ActionButton>
          </div>
        </Card>

        <Card className="p-3">
          <IntegrationCardHeader
            status={webCallouts.status}
            isLoading={webCallouts.query.isLoading}
            hasAccess={hasAccess}
          >
            <Webhook size="lg" color="foreground" />
            <span className="font-bold">Web Callouts</span>
          </IntegrationCardHeader>
          <p className="text-primary mb-4 text-sm">
            {t("webCalloutsIntegrationDescription", {
              defaultValue:
                "Send backend callouts from trace, observation, and session detail views to your own application.",
            })}
          </p>
          <ActionButton
            variant="secondary"
            hasAccess={hasAccess}
            href={`/project/${props.projectId}/settings/integrations/web-callouts`}
          >
            {t("configure", { defaultValue: "Configure" })}
          </ActionButton>
        </Card>
      </div>
    </div>
  );
};
