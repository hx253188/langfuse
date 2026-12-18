import { type TFunction } from "i18next";
import { useGatewayTranslation } from "@/src/features/ai-gateway/hooks/useGatewayTranslation";
import { Ban, ListTree, Pencil, RotateCcw, Users } from "@langfuse/icons";

import {
  TableCard,
  type TableCardProps,
} from "@/src/components/TableCard/TableCard";
import { CustomTooltip } from "@/src/components/design-system/CustomTooltip/CustomTooltip";
import type { PaginationBarProps } from "@/src/components/design-system/PaginationBar/PaginationBar";
import { createDateTableColumn } from "@/src/components/design-system/table/columns/createDateTableColumn";
import { createTextTableColumn } from "@/src/components/design-system/table/columns/createTextTableColumn";
import { createUserTableColumn } from "@/src/components/design-system/table/columns/createUserTableColumn";
import { createTableColumn } from "@/src/components/design-system/table/columns/utils/createTableColumn";
import type { TableProps } from "@/src/components/design-system/table/Table";
import type { MultiSelect } from "@/src/components/table/data-table-toolbar";
import type { RouterOutputs } from "@/src/utils/api";
import type { LangfuseColumnDef } from "@/src/components/table/types";
import {
  GATEWAY_BUDGET_STATUSES,
  type GatewayBudgetStatus,
} from "@/src/features/ai-gateway/constants/gatewayBudgetStatuses";
import {
  GATEWAY_ADMIN_SET_BUDGET_CHANGE_REASON,
  GATEWAY_ADMIN_SET_BUDGET_RESET_REASON,
  GATEWAY_ADMIN_SET_BUDGET_SHORT_REASON,
} from "@/src/features/ai-gateway/constants/gatewayAdminSetBudgetReasons";
import {
  GATEWAY_SPEND_TABS,
  type GatewaySpendTab,
} from "@/src/features/ai-gateway/components/GatewayBudgetsPage/constants/gatewaySpendTabs";
import { buildGatewayTracesHref } from "@/src/features/ai-gateway/fns/gatewayUrls/buildGatewayTracesHref";
import { formatGatewaySpendBudget } from "@/src/features/ai-gateway/fns/formatGatewaySpendBudget";
import { formatGatewaySpendBudgetResetsAt } from "@/src/features/ai-gateway/fns/formatGatewaySpendBudgetResetsAt";
import { GatewayDefaultBudgetTag } from "@/src/features/ai-gateway/components/GatewayDefaultBudgetTag/GatewayDefaultBudgetTag";
import { GatewayGroupBudgetTag } from "@/src/features/ai-gateway/components/GatewayBudgetsPage/components/GatewayBudgetsTabContent/components/GatewayBudgetsTable/components/GatewayGroupBudgetTag/GatewayGroupBudgetTag";
import { GatewaySpendBudgetBadge } from "@/src/features/ai-gateway/components/GatewaySpendBudgetBadge/GatewaySpendBudgetBadge";
import {
  GatewaySubjectFilterDropdown,
  type GatewaySubjectFilterDropdownProps,
} from "@/src/features/ai-gateway/components/GatewaySubjectFilterDropdown/GatewaySubjectFilterDropdown";
import {
  getGatewaySpendLimitWindowEnd,
  getGatewaySpendLimitWindowStart,
} from "@/src/features/ai-gateway/fns/gatewaySpendLimitWindow";
import { gatewaySpendBudgetIntervalOptions } from "@/src/features/ai-gateway/constants/gatewaySpendBudgetIntervalOptions";

/** One key or user with its budget, if any, as the server lists them. */
export type GatewayBudgetRow =
  RouterOutputs["aiGateway"]["listBudgets"]["rows"][number];

type GatewayBudgetsTableProps = Pick<
  TableProps<GatewayBudgetRow>,
  "data" | "onRowClick"
> & {
  tab: GatewaySpendTab;
  pagination: PaginationBarProps;
  search: { value: string; onChange: (value: string) => void };
  status: {
    value: GatewayBudgetStatus;
    onChange: (value: GatewayBudgetStatus) => void;
  };
  userFilter?: GatewaySubjectFilterDropdownProps;
  groupFilter?: GatewaySubjectFilterDropdownProps;
  /** Selects rows for the spend chart and bulk changes. */
  selectColumn: LangfuseColumnDef<GatewayBudgetRow>;
  multiSelect: MultiSelect;
  onEditBudget: (
    row: GatewayBudgetRow,
    groupScope?: "GROUP" | "GROUP_MEMBER_DEFAULT",
  ) => void;
  onResetBudget: (
    row: GatewayBudgetRow,
    groupScope?: "GROUP" | "GROUP_MEMBER_DEFAULT",
  ) => void;
  /** Configured ingestion project the user can open; hides "Show traces" when absent. */
  ingestionProjectId?: string | null;
  /** Link to a group's settings detail dialog; hides "View group" when absent. */
  getGroupHref?: (groupId: string) => string;
  /** Right of the search and filter, e.g. the default budget. */
  toolbarActions?: TableCardProps<GatewayBudgetRow>["toolbarActions"];
};

type Translate = TFunction<"ai-gateway">;

/** Fits "Default budget" next to its radio dot in the open menu, which is as wide as the trigger. */
const STATUS_FILTER_MIN_WIDTH_PX = 160;

const budgetSkeleton = (
  <div className="bg-skeleton h-5 w-16 shrink-0 rounded-sm" />
);

const intervalLabels = new Map(
  gatewaySpendBudgetIntervalOptions.map(({ value, label }) => [value, label]),
);

function createColumnsByTab(
  t: Translate,
): Record<GatewaySpendTab, LangfuseColumnDef<GatewayBudgetRow>[]> {
  const unlimitedBudgetCell = (
    <span className="text-muted-foreground font-mono text-xs">
      {t("unlimited", { defaultValue: "Unlimited" })}
    </span>
  );

  const budgetColumn = (subject: "key" | "user") =>
    createTableColumn<GatewayBudgetRow, GatewayBudgetRow["spendLimit"]>({
      accessorFn: (row) => row.spendLimit,
      id: "budget",
      header: t("columnBudget", { defaultValue: "Budget" }),
      size: 220,
      enableResizing: false,
      loadingCell: budgetSkeleton,
      renderCell: (spendLimit, { row }) => {
        if (!spendLimit) return unlimitedBudgetCell;
        const originGroupName = row.original.budgetGroup?.name ?? null;
        return (
          <span className="inline-flex items-center gap-2">
            <GatewaySpendBudgetBadge
              subject={subject}
              spendLimit={spendLimit}
              spentUsd={row.original.spentUsd}
              format="amounts"
            />
            {originGroupName !== null && (
              <GatewayGroupBudgetTag groupName={originGroupName} />
            )}
            {originGroupName === null && row.original.isDefault && (
              <GatewayDefaultBudgetTag subject={subject} />
            )}
          </span>
        );
      },
    });

  const groupTotalBudgetColumn = createTableColumn<
    GatewayBudgetRow,
    GatewayBudgetRow["spendLimit"]
  >({
    accessorFn: (row) => row.spendLimit,
    id: "groupBudget",
    header: t("columnGroupBudget", { defaultValue: "Group budget" }),
    size: 240,
    enableResizing: false,
    loadingCell: budgetSkeleton,
    renderCell: (spendLimit, { row }) => {
      if (!spendLimit) return unlimitedBudgetCell;
      return (
        <GatewaySpendBudgetBadge
          subject="group"
          spendLimit={spendLimit}
          spentUsd={row.original.spentUsd}
          format="withInterval"
        />
      );
    },
  });

  const groupMemberDefaultColumn = createTableColumn<
    GatewayBudgetRow,
    GatewayBudgetRow["memberDefaultLimit"]
  >({
    accessorFn: (row) => row.memberDefaultLimit,
    id: "memberDefault",
    header: t("columnMemberDefault", { defaultValue: "Member default" }),
    size: 240,
    enableResizing: false,
    loadingCell: budgetSkeleton,
    renderCell: (memberDefaultLimit, { row }) => {
      if (!memberDefaultLimit) return unlimitedBudgetCell;
      const formattedLimit = formatGatewaySpendBudget(memberDefaultLimit, t);
      const resetsAt = formatGatewaySpendBudgetResetsAt(
        memberDefaultLimit.interval,
      );
      const resetSentence = resetsAt
        ? t("resetsOn", { defaultValue: "Resets on {{date}}.", date: resetsAt })
        : t("neverResetsSentence", { defaultValue: "Never resets." });
      return (
        <span className="inline-flex items-center gap-2">
          <CustomTooltip
            content={
              <span className="flex flex-col gap-0.5">
                <span className="font-bold">
                  {t("perMemberDefault", {
                    defaultValue: "Per-member default",
                  })}
                </span>
                <span className="text-muted-foreground text-xs">
                  {t("perMemberDefaultDescription", {
                    defaultValue:
                      "Each member without a custom user budget gets {{limit}} across all their keys. {{resetSentence}}",
                    limit: formattedLimit,
                    resetSentence,
                  })}
                </span>
              </span>
            }
          >
            {({ getTriggerProps }) => (
              <span
                {...getTriggerProps()}
                tabIndex={0}
                className="inline-flex items-center gap-1 font-mono text-xs"
              >
                <span>{formattedLimit}</span>
                <span className="text-muted-foreground">
                  {t("perMemberSuffix", { defaultValue: "/ member" })}
                </span>
              </span>
            )}
          </CustomTooltip>
          {row.original.isMemberDefaultInherited && (
            <GatewayDefaultBudgetTag subject="group" />
          )}
        </span>
      );
    },
  });

  const groupSkeleton = (
    <div className="flex items-center gap-2">
      <div className="bg-skeleton size-4 shrink-0 rounded-sm" />
      <div className="bg-skeleton h-3.5 w-28 rounded-md" />
    </div>
  );

  const groupColumn = createTableColumn<
    GatewayBudgetRow,
    GatewayBudgetRow["name"]
  >({
    accessorFn: (row) => row.name,
    id: "group",
    header: t("columnGroup", { defaultValue: "Group" }),
    size: 240,
    enableResizing: false,
    loadingCell: groupSkeleton,
    renderCell: (name) => (
      <span className="ph-no-capture inline-flex min-w-0 items-center gap-2">
        <Users size="sm" color="muted" aria-hidden />
        <span className="truncate text-sm" title={name ?? undefined}>
          {name}
        </span>
      </span>
    ),
  });

  const membersColumn = createTextTableColumn<GatewayBudgetRow>({
    accessorFn: (row) => String(row.memberCount ?? 0),
    id: "members",
    header: t("columnMembers", { defaultValue: "Members" }),
    size: 100,
    enableResizing: false,
  });

  const resetsColumn = createTextTableColumn<GatewayBudgetRow>({
    accessorFn: (row) =>
      row.spendLimit
        ? t(`budgetIntervalShort.${row.spendLimit.interval}`, {
            defaultValue: intervalLabels.get(row.spendLimit.interval) ?? "",
          })
        : undefined,
    id: "resets",
    header: t("columnResets", { defaultValue: "Resets" }),
    hideBelowMd: true,
    enableResizing: false,
  });

  const nextResetColumn = createDateTableColumn<GatewayBudgetRow>({
    accessorFn: (row) =>
      row.spendLimit
        ? (getGatewaySpendLimitWindowEnd(
            row.spendLimit.interval,
            getGatewaySpendLimitWindowStart(row.spendLimit.interval),
          ) ?? undefined)
        : undefined,
    id: "nextReset",
    header: t("columnNextReset", { defaultValue: "Next reset" }),
    mode: "relative",
    hideBelowMd: true,
    enableResizing: false,
  });

  const userColumn = createUserTableColumn<GatewayBudgetRow>({
    accessorFn: (row) => row.user,
    id: "user",
    header: t("columnUser", { defaultValue: "User" }),
    variant: "avatar",
    nullValue: t("serviceAccount", { defaultValue: "Service account" }),
    sensitive: true,
    enableResizing: false,
  });

  return {
    apiKeys: [
      createTextTableColumn<GatewayBudgetRow>({
        accessorFn: (row) => row.name,
        id: "key",
        header: t("columnKey", { defaultValue: "Key" }),
        sensitive: true,
        enableResizing: false,
      }),
      userColumn,
      budgetColumn("key"),
      resetsColumn,
      nextResetColumn,
    ],
    users: [userColumn, budgetColumn("user"), resetsColumn, nextResetColumn],
    groups: [
      groupColumn,
      membersColumn,
      groupTotalBudgetColumn,
      groupMemberDefaultColumn,
    ],
  };
}

function getNotEditableReason(tab: GatewaySpendTab, t: Translate) {
  switch (tab) {
    case "users":
      return t("onlyAdminsChangeUserBudgets", {
        defaultValue: "Only gateway admins can change user budgets.",
      });
    case "groups":
      return t("onlyAdminsChangeGroupBudgets", {
        defaultValue: "Only gateway admins can change group budgets.",
      });
    case "apiKeys":
      return t("adminSetBudgetChangeReason", {
        defaultValue: GATEWAY_ADMIN_SET_BUDGET_CHANGE_REASON,
      });
  }
}

function getNoBudgetResetReason(
  tab: Exclude<GatewaySpendTab, "groups">,
  t: Translate,
) {
  return tab === "users"
    ? t("userHasNoBudgetToReset", {
        defaultValue: "This user has no budget to reset.",
      })
    : t("keyHasNoBudgetToReset", {
        defaultValue: "This key has no budget to reset.",
      });
}

function getCopyByTab(tab: GatewaySpendTab, t: Translate) {
  switch (tab) {
    case "apiKeys":
      return {
        searchPlaceholder: t("searchKeys", { defaultValue: "Search keys" }),
        noBudgets: t("noGatewayKeysYetShort", {
          defaultValue: "No gateway keys yet.",
        }),
        noMatches: t("noKeysMatchFilters", {
          defaultValue: "No keys match the current filters.",
        }),
      };
    case "users":
      return {
        searchPlaceholder: t("searchUsers", { defaultValue: "Search users" }),
        noBudgets: t("noGatewayUsersYet", {
          defaultValue: "No gateway users yet.",
        }),
        noMatches: t("noUsersMatchFilters", {
          defaultValue: "No users match the current filters.",
        }),
      };
    case "groups":
      return {
        searchPlaceholder: t("searchGroups", {
          defaultValue: "Search groups",
        }),
        noBudgets: t("noGroupsYet", { defaultValue: "No groups yet." }),
        noMatches: t("noGroupsMatchFilters", {
          defaultValue: "No groups match the current filters.",
        }),
      };
  }
}

/** Gateway keys or users with their budgets; selected rows filter the spend chart. */
export function GatewayBudgetsTable({
  tab,
  data,
  onRowClick,
  pagination,
  search,
  status,
  userFilter,
  groupFilter,
  selectColumn,
  multiSelect,
  onEditBudget,
  onResetBudget,
  ingestionProjectId,
  getGroupHref,
  toolbarActions,
}: GatewayBudgetsTableProps) {
  const { t } = useGatewayTranslation();
  const copy = getCopyByTab(tab, t);
  const columnsByTab = createColumnsByTab(t);
  const statusOptions: { value: GatewayBudgetStatus; label: string }[] = [
    { value: "all", label: t("all", { defaultValue: "All" }) },
    {
      value: "budgeted",
      label: t("withBudget", { defaultValue: "With budget" }),
    },
    {
      value: "default",
      label: t("defaultBudget", { defaultValue: "Default budget" }),
    },
    {
      value: "unlimited",
      label: t("unlimited", { defaultValue: "Unlimited" }),
    },
    {
      value: "exceeded",
      label: t("exceeded", { defaultValue: "Exceeded" }),
    },
  ];
  const isFiltered =
    search.value.trim().length > 0 ||
    status.value !== "all" ||
    (userFilter?.value.length ?? 0) > 0 ||
    (groupFilter?.value.length ?? 0) > 0;
  const getRowActions = (row: GatewayBudgetRow) => {
    if (tab === "groups") {
      return [
        {
          id: "editGroupBudget",
          type: "item" as const,
          title: t("editGroupBudget", { defaultValue: "Edit group budget" }),
          icon: Pencil,
          disabled: row.isEditable
            ? undefined
            : { reason: getNotEditableReason("groups", t) },
          onClick: () => onEditBudget(row, "GROUP"),
        },
        {
          id: "editMemberDefault",
          type: "item" as const,
          title: t("editMemberDefault", {
            defaultValue: "Edit member default",
          }),
          icon: Pencil,
          disabled: row.isEditable
            ? undefined
            : { reason: getNotEditableReason("groups", t) },
          onClick: () => onEditBudget(row, "GROUP_MEMBER_DEFAULT"),
        },
        {
          id: "resetGroupBudget",
          type: "item" as const,
          title: t("resetGroupBudget", { defaultValue: "Reset group budget" }),
          icon: RotateCcw,
          disabled: row.canResetBudget
            ? undefined
            : {
                reason: t("noSharedGroupBudgetToReset", {
                  defaultValue:
                    "This group has no shared group budget to reset.",
                }),
              },
          onClick: () => onResetBudget(row, "GROUP"),
        },
        {
          id: "resetMemberDefault",
          type: "item" as const,
          title: t("resetMemberDefault", {
            defaultValue: "Reset member default",
          }),
          icon: RotateCcw,
          disabled: row.canResetMemberDefault
            ? undefined
            : {
                reason: t("noCustomMemberDefaultToReset", {
                  defaultValue:
                    "This group has no custom member default to reset.",
                }),
              },
          onClick: () => onResetBudget(row, "GROUP_MEMBER_DEFAULT"),
        },
        ...(getGroupHref
          ? [
              {
                id: "viewGroup",
                type: "item" as const,
                title: t("viewGroup", { defaultValue: "View group" }),
                icon: Users,
                href: getGroupHref(row.subjectId),
              },
            ]
          : []),
      ];
    }

    return [
      {
        id: "editBudget",
        type: "item" as const,
        title: t("editBudget", { defaultValue: "Edit budget" }),
        icon: Pencil,
        description:
          tab === "apiKeys" && !row.isEditable
            ? t("adminSetBudgetShort", {
                defaultValue: GATEWAY_ADMIN_SET_BUDGET_SHORT_REASON,
              })
            : undefined,
        disabled: row.isEditable
          ? undefined
          : { reason: getNotEditableReason(tab, t) },
        onClick: () => onEditBudget(row),
      },
      {
        id: "resetBudget",
        type: "item" as const,
        title: t("resetBudget", { defaultValue: "Reset budget" }),
        icon: isResetLockedByAdmin(row) ? Ban : RotateCcw,
        description: isResetLockedByAdmin(row)
          ? t("adminSetBudgetShort", {
              defaultValue: GATEWAY_ADMIN_SET_BUDGET_SHORT_REASON,
            })
          : undefined,
        disabled: getResetBudgetDisabled(row, tab, t),
        onClick: () => onResetBudget(row),
      },
      ...(ingestionProjectId
        ? [
            {
              id: "showTraces",
              type: "item" as const,
              title: t("showTraces", { defaultValue: "Show traces" }),
              icon: ListTree,
              href: buildGatewayTracesHref({
                projectId: ingestionProjectId,
                subject: tab === "apiKeys" ? "key" : "user",
                subjectId: row.subjectId,
              }),
            },
          ]
        : []),
    ];
  };

  return (
    <TableCard
      tableName={GATEWAY_SPEND_TABS[tab].tableName}
      height="fill"
      columns={[selectColumn, ...columnsByTab[tab]]}
      data={data}
      onRowClick={onRowClick}
      actions={getRowActions}
      pagination={pagination}
      multiSelect={multiSelect}
      search={{ ...search, placeholder: copy.searchPlaceholder }}
      filters={[
        {
          id: "status",
          type: "select",
          label: t("status", { defaultValue: "Status" }),
          placeholder: t("all", { defaultValue: "All" }),
          options: statusOptions,
          value: status.value,
          onChange: (value) => status.onChange(toGatewayBudgetStatus(value)),
          minWidth: STATUS_FILTER_MIN_WIDTH_PX,
        },
        ...(userFilter
          ? [
              {
                id: "users",
                type: "custom" as const,
                content: <GatewaySubjectFilterDropdown {...userFilter} />,
              },
            ]
          : []),
        ...(groupFilter
          ? [
              {
                id: "groups",
                type: "custom" as const,
                content: <GatewaySubjectFilterDropdown {...groupFilter} />,
              },
            ]
          : []),
      ]}
      toolbarActions={toolbarActions}
      noResultsMessage={isFiltered ? copy.noMatches : copy.noBudgets}
    />
  );
}

function getResetBudgetDisabled(
  row: GatewayBudgetRow,
  tab: Exclude<GatewaySpendTab, "groups">,
  t: Translate,
) {
  if (!row.spendLimit) return { reason: getNoBudgetResetReason(tab, t) };
  if (!row.canResetBudget) {
    return {
      reason: t("adminSetBudgetResetReason", {
        defaultValue: GATEWAY_ADMIN_SET_BUDGET_RESET_REASON,
      }),
    };
  }
  return undefined;
}

function isResetLockedByAdmin(row: GatewayBudgetRow) {
  return row.spendLimit !== null && !row.canResetBudget;
}

function toGatewayBudgetStatus(value: string): GatewayBudgetStatus {
  return GATEWAY_BUDGET_STATUSES.find((status) => status === value) ?? "all";
}
