import { useTranslation } from "react-i18next";
import { KeyRound, PlusIcon, Settings, Waypoints } from "@langfuse/icons";

import { Button } from "@/src/components/design-system/Button/Button";
import {
  Card,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/src/components/ui/card";
import { GATEWAY_OVERVIEW_DOCS_URL } from "@/src/features/ai-gateway/constants/gatewayDocsUrls";
import { createProjectRoute } from "@/src/features/setup/setupRoutes";
import { buildGatewayPagePath } from "@/src/features/ai-gateway/fns/gatewayUrls/buildGatewayPagePath";

export type OrganizationSettingsTileState =
  | "noProjects"
  | "noProjectAccess"
  | "gatewayLoading"
  | "gatewaySetupPending"
  | "gatewayNoKey"
  | "gatewayHasKey";

export type OrganizationSettingsTileProps = {
  orgId: string;
  orgName: string;
  state: OrganizationSettingsTileState;
};

/** OrganizationSettingsTile shows a member without projects their next step in the org */
export function OrganizationSettingsTile({
  orgId,
  orgName,
  state,
}: OrganizationSettingsTileProps) {
  const { t } = useTranslation("settings");
  const actions = tileActions(state, orgId, t);
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base">
          {isGatewayState(state) && (
            <Waypoints size="base" color="default" aria-hidden="true" />
          )}
          {isGatewayState(state)
            ? t("AI Gateway tile title", { defaultValue: "AI Gateway" })
            : t("No projects", { defaultValue: "No projects" })}
        </CardTitle>
        <CardDescription>
          {state === "gatewayLoading" ? (
            <div className="bg-skeleton h-5 w-2/3 rounded-md" />
          ) : (
            tileDescription(state, orgName, t)
          )}
        </CardDescription>
      </CardHeader>
      {actions !== null && <CardFooter className="gap-2">{actions}</CardFooter>}
    </Card>
  );
}

function isGatewayState(state: OrganizationSettingsTileState) {
  return state.startsWith("gateway");
}

function tileDescription(
  state: Exclude<OrganizationSettingsTileState, "gatewayLoading">,
  orgName: string,
  t: ReturnType<typeof useTranslation<"settings">>["t"],
) {
  switch (state) {
    case "noProjects":
      return t("This organization has no projects yet.", {
        defaultValue: "This organization has no projects yet.",
      });
    case "noProjectAccess":
      return t("You don't have access to any projects in this organization.", {
        defaultValue:
          "You don't have access to any projects in this organization.",
      });
    case "gatewaySetupPending":
      return t(
        "The AI Gateway of {{orgName}} isn't ready yet. Your admin is still setting it up, so check back soon.",
        {
          defaultValue:
            "The AI Gateway of {{orgName}} isn't ready yet. Your admin is still setting it up, so check back soon.",
          orgName,
        },
      );
    case "gatewayNoKey":
      return t(
        "You've been invited to use the AI Gateway of {{orgName}}. Create your personal gateway key to start using your team's AI models.",
        {
          defaultValue:
            "You've been invited to use the AI Gateway of {{orgName}}. Create your personal gateway key to start using your team's AI models.",
          orgName,
        },
      );
    case "gatewayHasKey":
      return t(
        "You're set up with the AI Gateway of {{orgName}}. Manage your gateway keys or see which AI models you can use.",
        {
          defaultValue:
            "You're set up with the AI Gateway of {{orgName}}. Manage your gateway keys or see which AI models you can use.",
          orgName,
        },
      );
  }
}

function tileActions(
  state: OrganizationSettingsTileState,
  orgId: string,
  t: ReturnType<typeof useTranslation<"settings">>["t"],
) {
  const settingsButton = (
    <Button
      variant="secondary"
      href={`/organization/${orgId}/settings`}
      icon={Settings}
      text={t("Organization settings", {
        defaultValue: "Organization settings",
      })}
    />
  );
  const keysHref = buildGatewayPagePath(orgId, "api-keys");
  const docsButton = (
    <Button
      variant="secondary"
      href={GATEWAY_OVERVIEW_DOCS_URL}
      text={t("What's the AI Gateway?", {
        defaultValue: "What's the AI Gateway?",
      })}
    />
  );

  switch (state) {
    case "noProjects":
      return (
        <>
          <Button
            href={createProjectRoute(orgId)}
            icon={PlusIcon}
            text={t("New project", { defaultValue: "New project" })}
          />
          {settingsButton}
        </>
      );
    case "noProjectAccess":
      return settingsButton;
    case "gatewayLoading":
      return null;
    case "gatewaySetupPending":
      return docsButton;
    case "gatewayNoKey":
      return (
        <>
          <Button
            href={keysHref}
            icon={KeyRound}
            text={t("Create gateway key", {
              defaultValue: "Create gateway key",
            })}
          />
          {docsButton}
        </>
      );
    case "gatewayHasKey":
      return (
        <>
          <Button
            variant="secondary"
            href={keysHref}
            icon={KeyRound}
            text={t("Manage gateway keys", {
              defaultValue: "Manage gateway keys",
            })}
          />
          <Button
            variant="secondary"
            href={buildGatewayPagePath(orgId, "models")}
            text={t("View models", { defaultValue: "View models" })}
          />
        </>
      );
  }
}
