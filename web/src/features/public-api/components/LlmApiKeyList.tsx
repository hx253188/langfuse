import { useMemo } from "react";
import { useTranslation } from "react-i18next";
import { Building2, Plug } from "@langfuse/icons";

import { useHasProjectAccess } from "@/src/features/rbac/utils/checkProjectAccess";
import { Banner } from "@/src/components/design-system/Banner/Banner";
import { InfoHint } from "@/src/components/design-system/InfoHint/InfoHint";
import Header from "@/src/components/layouts/header";
import { LlmConnectionEmptyState } from "@/src/features/public-api/components/LlmConnectionEmptyState/LlmConnectionEmptyState";
import { ConnectedLLMApiKeySettingsTable } from "./LLMApiKeySettingsTable/ConnectedLLMApiKeySettingsTable";
import { type LLMApiKeySettingsTableRow } from "./LLMApiKeySettingsTable/LLMApiKeySettingsTable";
import type { AsyncTableData } from "@/src/components/design-system/table/Table";
import { api } from "@/src/utils/api";

export function LlmApiKeyList(props: {
  organizationId: string;
  organizationName: string;
  projectId: string;
  projectName: string;
}) {
  const hasAccess = useHasProjectAccess({
    projectId: props.projectId,
    scope: "llmApiKeys:read",
  });
  const { t } = useTranslation("settings");
  const inherited = api.llmApiKey.inherited.useQuery(
    {
      projectId: props.projectId,
      includeDecisionModels: true,
    },
    { enabled: hasAccess },
  );
  const organizationTableData = useMemo<
    AsyncTableData<LLMApiKeySettingsTableRow[]>
  >(() => {
    if (inherited.isLoading) return { status: "loading" };
    if (inherited.isError) {
      return {
        status: "error",
        error: "Failed to load organization connections",
      };
    }
    return {
      status: "success",
      data: (inherited.data ?? []).map((apiKey) => ({
        ...apiKey,
        overriddenByProject: undefined,
      })),
    };
  }, [inherited.data, inherited.isError, inherited.isLoading]);
  const organizationProviders = useMemo(
    () => new Set((inherited.data ?? []).map((apiKey) => apiKey.provider)),
    [inherited.data],
  );

  if (!hasAccess) {
    return (
      <Banner title={t("accessDenied", { defaultValue: "Access denied" })}>
        {t("llmApiKeysNoPermissionView", {
          defaultValue:
            "You do not have permission to view LLM API keys for this project.",
        })}
      </Banner>
    );
  }

  return (
    <div id="llm-api-keys">
      <section>
        <ConnectedLLMApiKeySettingsTable
          owner={{
            scope: "organization",
            organizationId: props.organizationId,
          }}
          data={organizationTableData}
          emptyState={
            <LlmConnectionEmptyState
              icon={Building2}
              title={t("orgLlmConnectionsEmptyTitle", {
                defaultValue: "No organization connections",
              })}
              description={t("orgLlmConnectionsEmptyDescription", {
                defaultValue:
                  "Organization connections are shared with every project in {{organization}}.",
                organization: props.organizationName,
              })}
            />
          }
          toolbarContent={
            <div className="flex items-center gap-1">
              <Header
                title={t("organizationConnectionsHeader", {
                  defaultValue: "Organization connections",
                })}
                className="mb-0!"
              />
              <InfoHint
                label={t("orgLlmConnectionsInfoLabel", {
                  defaultValue: "About organization connections",
                })}
                content={t("projectConnectionsInfoContent", {
                  defaultValue:
                    "Organization connections are inherited by this project. Project connections with the same provider name take precedence.",
                })}
              />
            </div>
          }
        />
      </section>
      <section className="mt-6">
        <ConnectedLLMApiKeySettingsTable
          owner={{ scope: "project", projectId: props.projectId }}
          overriddenProviders={organizationProviders}
          emptyState={
            <LlmConnectionEmptyState
              icon={Plug}
              title={t("projectConnectionsEmptyTitle", {
                defaultValue: "No project connections",
              })}
              description={t("projectConnectionsEmptyDescription", {
                defaultValue:
                  "Project connections are only available in {{project}} and take precedence over organization connections with the same provider.",
                project: props.projectName,
              })}
            />
          }
          toolbarContent={
            <Header
              title={t("projectConnectionsHeader", {
                defaultValue: "Project connections",
              })}
              className="mb-0!"
            />
          }
        />
      </section>
    </div>
  );
}
