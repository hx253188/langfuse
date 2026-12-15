import { type TFunction } from "i18next";
import { useGatewayTranslation } from "@/src/features/ai-gateway/hooks/useGatewayTranslation";
import { Ban, ListTree, Pencil, RotateCcw, Trash } from "@langfuse/icons";
import { formatDistanceToNowStrict } from "date-fns";

import { TableCard } from "@/src/components/TableCard/TableCard";
import type { PaginationBarProps } from "@/src/components/design-system/PaginationBar/PaginationBar";
import { createDateTableColumn } from "@/src/components/design-system/table/columns/createDateTableColumn";
import { createBadgeListTableColumn } from "@/src/components/design-system/table/columns/createBadgeListTableColumn";
import { createTextTableColumn } from "@/src/components/design-system/table/columns/createTextTableColumn";
import { createUserTableColumn } from "@/src/components/design-system/table/columns/createUserTableColumn";
import { createTableColumn } from "@/src/components/design-system/table/columns/utils/createTableColumn";
import { buildLocalIsoDatePresentation } from "@/src/utils/dates";
import type {
  AsyncTableData,
  TableProps,
} from "@/src/components/design-system/table/Table";
import type { LangfuseColumnDef } from "@/src/components/table/types";
import { isApiKeyExpired } from "@/src/features/apiKey/helpers/isApiKeyExpired";
import { GATEWAY_API_KEY_LAST_USED_WINDOW_DAYS } from "@/src/features/ai-gateway/constants/gatewayApiKeyLastUsed";
import {
  GATEWAY_ADMIN_SET_BUDGET_RESET_REASON,
  GATEWAY_ADMIN_SET_BUDGET_SHORT_REASON,
} from "@/src/features/ai-gateway/constants/gatewayAdminSetBudgetReasons";
import { GatewayApiKeysEmptyState } from "@/src/features/ai-gateway/components/GatewayApiKeysPage/components/GatewayApiKeysTable/components/GatewayApiKeysEmptyState/GatewayApiKeysEmptyState";
import { GatewayDefaultBudgetTag } from "@/src/features/ai-gateway/components/GatewayDefaultBudgetTag/GatewayDefaultBudgetTag";
import { GatewaySpendBudgetBadge } from "@/src/features/ai-gateway/components/GatewaySpendBudgetBadge/GatewaySpendBudgetBadge";
import {
  GatewaySubjectFilterDropdown,
  type GatewaySubjectFilterDropdownProps,
} from "@/src/features/ai-gateway/components/GatewaySubjectFilterDropdown/GatewaySubjectFilterDropdown";
import { GatewayApiKeyModelsCell } from "@/src/features/ai-gateway/components/GatewayApiKeysPage/components/GatewayApiKeysTable/components/GatewayApiKeyModelsCell/GatewayApiKeyModelsCell";
import { buildGatewayTracesHref } from "@/src/features/ai-gateway/fns/gatewayUrls/buildGatewayTracesHref";
import { parseGatewayAllowedModels } from "@/src/features/ai-gateway/fns/parseGatewayAllowedModels";
import { isGatewayApiKeyBudgetLockedByAdmin } from "@/src/features/ai-gateway/fns/spendLimits/isGatewayApiKeyBudgetLockedByAdmin";
import type { GatewaySpendLimit } from "@/src/features/ai-gateway/types/gatewaySpendLimit";

type GatewayApiKey = {
  metadata: unknown;
  allowedModels: unknown;
  spendLimit: GatewaySpendLimit | null;
  /** The organization's default key budget, which caps the key while it has no `spendLimit` of its own. */
  defaultSpendLimit?: GatewaySpendLimit | null;
  hasSeveralSpendLimits: boolean;
  /** False for a member when a gateway admin set the key's budget or it has the default. */
  canResetBudget: boolean;
  apiKey: {
    id: string;
    publicKey: string;
    displaySecretKey: string;
    note: string | null;
    createdAt: Date;
    expiresAt: Date | null;
    user: {
      name: string | null;
      email: string | null;
      image: string | null;
    } | null;
  };
  /** Absent until the last-used query resolves, and when the key had no gateway traffic in the window. */
  lastUsedAt?: Date;
  /** Spend against `spendLimit`, or else `defaultSpendLimit`, in its current window; absent until the spend query resolves. */
  spentUsd?: number;
};

const lastUsedSkeleton = <div className="bg-skeleton h-4 w-1/2 rounded-md" />;

/** `isTracked` is false when gateway traffic is not recorded (ingestion mode `NONE` or no active ingestion project). */
type GatewayApiKeysLastUsedState =
  | { status: "loading" }
  | { status: "error" }
  | { status: "success"; isTracked: boolean };

type GatewayApiKeysSpendState = { status: "loading" | "error" | "success" };

const budgetSkeleton = (
  <div className="bg-skeleton h-5 w-16 shrink-0 rounded-sm" />
);

export function GatewayApiKeysTable({
  data,
  lastUsed,
  spend,
  onEdit,
  onResetBudget,
  onRevoke,
  onCreateKey,
  ingestionProjectId,
  pagination,
  search,
  userFilter,
  groupFilter,
  orderBy,
  setOrderBy,
}: Pick<TableProps<GatewayApiKey>, "orderBy" | "setOrderBy"> & {
  data: AsyncTableData<GatewayApiKey[]>;
  lastUsed: GatewayApiKeysLastUsedState;
  spend: GatewayApiKeysSpendState;
  onEdit: (apiKey: GatewayApiKey) => void;
  onResetBudget: (apiKey: GatewayApiKey) => void;
  onRevoke: (apiKeyId: string) => void;
  onCreateKey: () => void;
  /** Configured ingestion project the user can open; hides "Show traces" when absent. */
  ingestionProjectId?: string | null;
  pagination: PaginationBarProps;
  search: { value: string; onChange: (value: string) => void };
  userFilter?: GatewaySubjectFilterDropdownProps;
  groupFilter?: GatewaySubjectFilterDropdownProps;
}) {
  const { t } = useGatewayTranslation();
  const hasFilters =
    search.value.trim().length > 0 ||
    (userFilter?.value.length ?? 0) > 0 ||
    (groupFilter?.value.length ?? 0) > 0;
  /** An out-of-range page is also empty; it keeps the table so its pagination can page back. */
  const hasNoKeys = !hasFilters && pagination.totalCount === 0;
  const columns: LangfuseColumnDef<GatewayApiKey>[] = [
    createDateTableColumn<GatewayApiKey>({
      accessorFn: (row) => row.apiKey.createdAt,
      id: "createdAt",
      header: t("columnCreated", { defaultValue: "Created" }),
      enableResizing: false,
      enableSorting: true,
    }),
    createTextTableColumn<GatewayApiKey>({
      accessorFn: (row) => row.apiKey.note,
      id: "description",
      header: t("columnName", { defaultValue: "Name" }),
      nullValue: "-",
      enableResizing: false,
      enableSorting: true,
    }),
    createTextTableColumn<GatewayApiKey>({
      accessorFn: (row) => row.apiKey.displaySecretKey,
      id: "key",
      header: t("columnKey", { defaultValue: "Key" }),
      sensitive: true,
      enableResizing: false,
    }),
    createUserTableColumn<GatewayApiKey>({
      accessorFn: (row) => row.apiKey.user,
      id: "user",
      header: t("columnUser", { defaultValue: "User" }),
      variant: "avatar",
      nullValue: t("serviceAccount", { defaultValue: "Service account" }),
      hideBelowMd: true,
      enableResizing: false,
    }),
    createDateTableColumn<GatewayApiKey>({
      accessorFn: (row) => row.apiKey.expiresAt,
      id: "expiresAt",
      header: t("columnExpiration", { defaultValue: "Expiration" }),
      hideBelowMd: true,
      enableResizing: false,
      enableSorting: true,
      emptyValue: t("noExpiration", { defaultValue: "No expiration" }),
      getPrefix: (expiresAt) =>
        isApiKeyExpired(expiresAt)
          ? t("expiredOn", { defaultValue: "Expired on " })
          : null,
    }),
    createTableColumn<GatewayApiKey, GatewayApiKey["spendLimit"]>({
      accessorFn: (row) => row.spendLimit,
      id: "budget",
      header: t("columnBudget", { defaultValue: "Budget" }),
      size: 200,
      hideBelowMd: true,
      enableResizing: false,
      loadingCell: budgetSkeleton,
      renderCell: (spendLimit, { row }) => {
        const applied = spendLimit ?? row.original.defaultSpendLimit;
        if (!applied) {
          return (
            <span className="text-muted-foreground">
              {t("noBudget", { defaultValue: "No budget" })}
            </span>
          );
        }
        if (spend.status === "loading") return budgetSkeleton;
        return (
          <span className="inline-flex items-center gap-2">
            <GatewaySpendBudgetBadge
              subject="key"
              spendLimit={applied}
              spentUsd={row.original.spentUsd}
            />
            {!spendLimit && <GatewayDefaultBudgetTag subject="key" />}
          </span>
        );
      },
    }),
    createTableColumn<GatewayApiKey, Date>({
      accessorFn: (row) => row.lastUsedAt,
      id: "lastUsedAt",
      header: t("columnLastUsed", { defaultValue: "Last used" }),
      hideBelowMd: true,
      enableResizing: false,
      loadingCell: lastUsedSkeleton,
      renderCell: (lastUsedAt) => {
        if (lastUsed.status === "loading") return lastUsedSkeleton;
        if (!lastUsedAt) {
          return (
            <span className="text-muted-foreground">
              {lastUsed.status === "success" && lastUsed.isTracked
                ? t("notUsedDays", {
                    defaultValue: "Not used ({{days}}d)",
                    days: GATEWAY_API_KEY_LAST_USED_WINDOW_DAYS,
                  })
                : t("unavailable", { defaultValue: "Unavailable" })}
            </span>
          );
        }
        return (
          <span
            className="block w-full truncate"
            title={buildLocalIsoDatePresentation({ date: lastUsedAt })?.title}
          >
            {formatDistanceToNowStrict(lastUsedAt, { addSuffix: true })}
          </span>
        );
      },
    }),
    createTableColumn<GatewayApiKey, string[]>({
      accessorFn: (row) => parseGatewayAllowedModels(row.allowedModels),
      id: "allowedModels",
      header: t("columnModels", { defaultValue: "Models" }),
      sensitive: true,
      hideBelowMd: true,
      enableResizing: false,
      loadingCell: <div className="bg-skeleton h-5 w-16 shrink-0 rounded-sm" />,
      renderCell: (patterns) => (
        <GatewayApiKeyModelsCell patterns={patterns ?? null} />
      ),
    }),
    createBadgeListTableColumn<GatewayApiKey>({
      accessorFn: (row) => getMetadataEntries(row.metadata),
      id: "metadata",
      header: t("columnMetadata", { defaultValue: "Metadata" }),
      sensitive: true,
      enableResizing: false,
    }),
  ];

  const getRowActions = (row: GatewayApiKey) => [
    {
      id: "edit",
      type: "item" as const,
      title: t("editKey", { defaultValue: "Edit key" }),
      icon: Pencil,
      onClick: () => onEdit(row),
    },
    {
      id: "resetBudget",
      type: "item" as const,
      title: t("resetBudget", { defaultValue: "Reset budget" }),
      icon: isGatewayApiKeyBudgetLockedByAdmin(row) ? Ban : RotateCcw,
      description: isGatewayApiKeyBudgetLockedByAdmin(row)
        ? t("adminSetBudgetShort", {
            defaultValue: GATEWAY_ADMIN_SET_BUDGET_SHORT_REASON,
          })
        : undefined,
      disabled: getResetBudgetDisabled(row, t),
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
              subject: "key",
              subjectId: row.apiKey.id,
            }),
          },
        ]
      : []),
    {
      id: "revoke",
      type: "item" as const,
      title: t("revokeKey", { defaultValue: "Revoke key" }),
      icon: Trash,
      variant: "destructive" as const,
      onClick: () => onRevoke(row.apiKey.id),
    },
  ];

  return (
    <TableCard
      tableName="gatewayApiKeys"
      height="fill"
      columns={columns}
      data={data}
      orderBy={orderBy}
      setOrderBy={setOrderBy}
      actions={getRowActions}
      pagination={pagination}
      search={
        hasNoKeys
          ? undefined
          : {
              ...search,
              placeholder: t("searchKeysByNameOrUser", {
                defaultValue: "Search by name or user",
              }),
            }
      }
      filters={
        hasNoKeys
          ? undefined
          : [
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
                      content: (
                        <GatewaySubjectFilterDropdown {...groupFilter} />
                      ),
                    },
                  ]
                : []),
            ]
      }
      noResultsMessage={
        hasFilters
          ? t("noGatewayKeysMatchFilters", {
              defaultValue: "No gateway keys match the current filters.",
            })
          : t("noGatewayKeysCreated", {
              defaultValue: "No gateway keys created.",
            })
      }
      emptyState={
        hasNoKeys ? (
          <GatewayApiKeysEmptyState onCreateKey={onCreateKey} />
        ) : undefined
      }
    />
  );
}

function getResetBudgetDisabled(
  row: GatewayApiKey,
  t: TFunction<"ai-gateway">,
) {
  if (!row.spendLimit && !row.defaultSpendLimit) {
    return {
      reason: t("noBudgetToReset", {
        defaultValue: "This key has no budget to reset.",
      }),
    };
  }
  if (isGatewayApiKeyBudgetLockedByAdmin(row)) {
    return {
      reason: t("adminSetBudgetResetReason", {
        defaultValue: GATEWAY_ADMIN_SET_BUDGET_RESET_REASON,
      }),
    };
  }
  return undefined;
}

function getMetadataEntries(value: unknown) {
  if (!value || typeof value !== "object" || Array.isArray(value)) return [];
  return Object.entries(value).flatMap(([key, item]) =>
    item === null ||
    typeof item === "string" ||
    typeof item === "number" ||
    typeof item === "boolean"
      ? [`${key}: ${String(item)}`]
      : [],
  );
}
