/* eslint-disable @typescript-eslint/no-use-before-define */
import { Fragment, useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import type { TFunction } from "i18next";

import {
  systemRoleAccessRights,
  type SystemRolePolicy,
} from "@langfuse/shared/rbac";
import { type SystemRole } from "@langfuse/shared/src/db";
import { Badge } from "@/src/components/design-system/Badge/Badge";
import { cn } from "@/src/utils/tailwind";

const resourceKindLabelKeys: Record<
  ResourceKind,
  "rbacResourceKindOrganization" | "rbacResourceKindProject"
> = {
  organization: "rbacResourceKindOrganization",
  project: "rbacResourceKindProject",
};

const resourceKindOrder: ResourceKind[] = ["organization", "project"];

const actionOrder = [
  "read",
  "create",
  "update",
  "save",
  "delete",
  "CUD",
  "CRUD",
];

const entityLabelKeys: Record<string, RbacEntityLabelKey> = {
  projects: "rbacEntityProjects",
  organization: "rbacEntityOrganization",
  organizationMembers: "rbacEntityOrganizationMembers",
  langfuseCloudBilling: "rbacEntityBilling",
  orgAuditLogs: "rbacEntityOrgAuditLogs",
  projectAuditLogs: "rbacEntityProjectAuditLogs",
  projectMembers: "rbacEntityProjectMembers",
  apiKeys: "rbacEntityApiKeys",
  objects: "rbacEntityObjects",
  traces: "rbacEntityTraces",
  media: "rbacEntityMedia",
  scores: "rbacEntityScores",
  scoreConfigs: "rbacEntityScoreConfigs",
  annotationQueues: "rbacEntityAnnotationQueues",
  annotationQueueAssignments: "rbacEntityAnnotationQueueAssignments",
  project: "rbacEntityProject",
  integrations: "rbacEntityIntegrations",
  datasets: "rbacEntityDatasets",
  prompts: "rbacEntityPrompts",
  promptProtectedLabels: "rbacEntityPromptProtectedLabels",
  dashboards: "rbacEntityDashboards",
  models: "rbacEntityModels",
  batchExports: "rbacEntityBatchExports",
  evaluator: "rbacEntityEvaluators",
  evaluationRule: "rbacEntityEvaluationRules",
  evalJobExecution: "rbacEntityEvalJobExecution",
  evalDefaultModel: "rbacEntityEvalDefaultModel",
  llmApiKeys: "rbacEntityLlmApiKeys",
  llmSchemas: "rbacEntityLlmSchemas",
  llmTools: "rbacEntityLlmTools",
  playground: "rbacEntityPlayground",
  comments: "rbacEntityComments",
  promptExperiments: "rbacEntityPromptExperiments",
  TableViewPresets: "rbacEntityTableViewPresets",
  automations: "rbacEntityAutomations",
  alerts: "rbacEntityAlerts",
  gateway: "rbacEntityAiGateway",
  experiments: "rbacEntityExperiments",
  sessions: "rbacEntitySessions",
  metrics: "rbacEntityMetrics",
  feedback: "rbacEntityFeedback",
};

/** RolePermissionList groups permissions by resource kind and entity. */
export const RolePermissionList = ({ role }: { role: RoleOrRoles }) => {
  const { t } = useTranslation("settings");
  const policies = rolePolicies(role);

  if (policies.length === 0)
    return (
      <p className="text-muted-foreground text-xs italic">
        {t("rbacNoPermissions", { defaultValue: "No permissions granted." })}
      </p>
    );

  return (
    <div className="grid grid-cols-1 items-center gap-x-6 gap-y-1 pb-5 sm:grid-cols-[max-content_1fr] sm:gap-y-2">
      {resourceKindOrder.map((kind) => {
        const scopes = policies
          .filter((policy) => policy.resourceKind === kind)
          .flatMap((policy) => policy.actions);
        if (scopes.length === 0) return null;

        return (
          <Fragment key={kind}>
            <SectionHeader label={t(resourceKindLabelKeys[kind])} />
            {groupByEntity(scopes, t).map((group) => (
              <div key={group.entity} className="contents">
                <span className="pl-4 text-xs leading-tight font-bold whitespace-nowrap">
                  {group.title}
                </span>
                <div className="flex flex-wrap gap-1 px-4 pb-2 sm:pb-0 sm:pl-0">
                  {group.actions.map((action) => (
                    <Badge
                      key={action}
                      color="outline"
                      size="sm"
                      text={action}
                    />
                  ))}
                </div>
              </div>
            ))}
          </Fragment>
        );
      })}
    </div>
  );
};

/** SectionHeader adds a shadow while pinned. */
const SectionHeader = ({ label }: { label: string }) => {
  const ref = useRef<HTMLSpanElement>(null);
  const [stuck, setStuck] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let root: HTMLElement | null = el.parentElement;
    while (root && getComputedStyle(root).overflowY === "visible")
      root = root.parentElement;
    const observer = new IntersectionObserver(
      // Pinned headers clip by one pixel.
      ([entry]) => setStuck(entry.intersectionRatio < 1),
      { root, threshold: [1] },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <span
      ref={ref}
      className={cn(
        "bg-modal text-muted-foreground sticky -top-px z-10 col-span-full block px-4 pt-4 pb-2 text-[0.65rem] font-bold tracking-wider uppercase",
        stuck && "shadow-[0_8px_8px_-4px_hsl(var(--modal))]",
      )}
    >
      {label}
    </span>
  );
};

/** groupByEntity groups scope actions by entity and sorts each group. */
const groupByEntity = (
  scopes: string[],
  t: TFunction<"settings">,
): EntityGroup[] => {
  const byEntity = new Map<string, string[]>();
  for (const scope of scopes) {
    const separator = scope.indexOf(":");
    const entity = separator === -1 ? scope : scope.slice(0, separator);
    const action = separator === -1 ? scope : scope.slice(separator + 1);
    const actions = byEntity.get(entity) ?? [];
    if (!actions.includes(action)) actions.push(action);
    byEntity.set(entity, actions);
  }
  return Array.from(byEntity.entries()).map(([entity, actions]) => {
    const labelKey = entityLabelKeys[entity];
    return {
      entity,
      title: labelKey ? t(labelKey) : entity,
      actions: [...actions].sort(compareActions),
    };
  });
};

/** compareActions puts unranked actions last, alphabetically. */
const compareActions = (a: string, b: string): number => {
  const rankA = actionOrder.indexOf(a);
  const rankB = actionOrder.indexOf(b);
  if (rankA === -1 && rankB === -1) return a.localeCompare(b);
  if (rankA === -1) return 1;
  if (rankB === -1) return -1;
  return rankA - rankB;
};

export const rolePermissionCountLabel = (
  role: RoleOrRoles,
  t: TFunction<"settings">,
): string => `${rolePermissionCount(role)} ${rolePermissionNoun(role, t)}`;

export const rolePermissionNoun = (
  role: RoleOrRoles,
  t: TFunction<"settings">,
): string =>
  rolePermissionCount(role) === 1
    ? t("rbacPermissionOne", { defaultValue: "permission" })
    : t("rbacPermissionMany", { defaultValue: "permissions" });

export const rolePermissionCount = (role: RoleOrRoles): number =>
  new Set(
    rolePolicies(role).flatMap((policy) =>
      policy.actions.map((action) => `${policy.resourceKind}/${action}`),
    ),
  ).size;

const rolePolicies = (role: RoleOrRoles): SystemRolePolicy[] =>
  toRoles(role).flatMap((r) => systemRoleAccessRights[r].policies);

export const toRoles = (role: RoleOrRoles): readonly SystemRole[] =>
  typeof role === "string" ? [role] : role;

export type RoleOrRoles = SystemRole | readonly SystemRole[];

type ResourceKind = SystemRolePolicy["resourceKind"];

type RbacEntityLabelKey =
  | "rbacEntityProjects"
  | "rbacEntityOrganization"
  | "rbacEntityOrganizationMembers"
  | "rbacEntityBilling"
  | "rbacEntityOrgAuditLogs"
  | "rbacEntityProjectAuditLogs"
  | "rbacEntityProjectMembers"
  | "rbacEntityApiKeys"
  | "rbacEntityObjects"
  | "rbacEntityTraces"
  | "rbacEntityMedia"
  | "rbacEntityScores"
  | "rbacEntityScoreConfigs"
  | "rbacEntityAnnotationQueues"
  | "rbacEntityAnnotationQueueAssignments"
  | "rbacEntityProject"
  | "rbacEntityIntegrations"
  | "rbacEntityDatasets"
  | "rbacEntityPrompts"
  | "rbacEntityPromptProtectedLabels"
  | "rbacEntityDashboards"
  | "rbacEntityModels"
  | "rbacEntityBatchExports"
  | "rbacEntityEvaluators"
  | "rbacEntityEvaluationRules"
  | "rbacEntityEvalJobExecution"
  | "rbacEntityEvalDefaultModel"
  | "rbacEntityLlmApiKeys"
  | "rbacEntityLlmSchemas"
  | "rbacEntityLlmTools"
  | "rbacEntityPlayground"
  | "rbacEntityComments"
  | "rbacEntityPromptExperiments"
  | "rbacEntityTableViewPresets"
  | "rbacEntityAutomations"
  | "rbacEntityAlerts"
  | "rbacEntityAiGateway"
  | "rbacEntityExperiments"
  | "rbacEntitySessions"
  | "rbacEntityMetrics"
  | "rbacEntityFeedback";

type EntityGroup = {
  entity: string;
  title: string;
  actions: string[];
};
