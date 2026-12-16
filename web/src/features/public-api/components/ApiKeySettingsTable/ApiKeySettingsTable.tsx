import { useTranslation } from "react-i18next";
import { useCallback, useMemo } from "react";
import { Pencil, Trash } from "@langfuse/icons";

import { type TableProps } from "@/src/components/design-system/table/Table";
import { createDateTableColumn } from "@/src/components/design-system/table/columns/createDateTableColumn";
import { createTextTableColumn } from "@/src/components/design-system/table/columns/createTextTableColumn";
import { createUserTableColumn } from "@/src/components/design-system/table/columns/createUserTableColumn";
import {
  TableCard,
  type TableCardProps,
} from "@/src/components/TableCard/TableCard";
import { type LangfuseColumnDef } from "@/src/components/table/types";
import { isApiKeyExpired } from "@/src/features/apiKey/helpers/isApiKeyExpired";
import type { TFunction } from "i18next";
import { type RouterOutput } from "@/src/utils/types";

const EXCLUDE_GATEWAY_KEYS = "exclude-gateway";
const ALL_KEYS = "all";

const getGatewayKeyFilterOptions = (t: TFunction<"settings">) => [
  {
    value: EXCLUDE_GATEWAY_KEYS,
    label: t("Exclude gateway keys", { defaultValue: "Exclude gateway keys" }),
  },
  {
    value: ALL_KEYS,
    label: t("All API keys", { defaultValue: "All API keys" }),
  },
];

export type ApiKeySettingsTableRow =
  | RouterOutput["projectApiKeys"]["byProjectId"][number]
  | RouterOutput["organizationApiKeys"]["byOrganizationId"][number];

export function ApiKeySettingsTable({
  editNameAction,
  hasWriteAccess,
  onDelete,
  search,
  gatewayKeyFilter,
  ...tableProps
}: ApiKeySettingsTableProps) {
  const { t } = useTranslation("settings");
  const columns = useMemo<LangfuseColumnDef<ApiKeySettingsTableRow>[]>(
    () => [
      createTextTableColumn<ApiKeySettingsTableRow>({
        id: "note",
        accessorFn: (apiKey) => apiKey.note || null,
        header: t("Name", { defaultValue: "Name" }),
        enableResizing: false,
        nullValue: "—",
        trailingAction: editNameAction.hasAccess
          ? {
              type: "custom",
              icon: Pencil,
              label: t("Edit name", { defaultValue: "Edit name" }),
              onClick: ({ row }) => editNameAction.onClick(row.original),
            }
          : undefined,
      }),
      createUserTableColumn<ApiKeySettingsTableRow>({
        accessorKey: "createdByUser",
        header: t("Created By", { defaultValue: "Created By" }),
        variant: "avatar",
        nullValue: "—",
        hideBelowMd: true,
        enableResizing: false,
        getUser: (user, { row }) => {
          if (user?.name || user?.email) return { type: "user", user };
          if (user) {
            return {
              type: "user",
              user: {
                name: t("Unknown user", { defaultValue: "Unknown user" }),
                image: user.image,
              },
            };
          }
          if (row.original.createdByApiKey) {
            return {
              type: "user",
              user: { name: row.original.createdByApiKey.publicKey },
            };
          }
          return undefined;
        },
      }),
      createTextTableColumn<ApiKeySettingsTableRow>({
        accessorKey: "publicKey",
        header: t("Public Key", { defaultValue: "Public Key" }),
        trailingAction: { type: "copy-to-clipboard" },
        enableResizing: false,
      }),
      createTextTableColumn<ApiKeySettingsTableRow>({
        accessorKey: "displaySecretKey",
        header: t("Secret Key", { defaultValue: "Secret Key" }),
        enableResizing: false,
      }),
      createDateTableColumn<ApiKeySettingsTableRow>({
        accessorKey: "expiresAt",
        header: t("Expiration", { defaultValue: "Expiration" }),
        hideBelowMd: true,
        enableResizing: false,
        emptyValue: t("No expiration", { defaultValue: "No expiration" }),
        getPrefix: (expiresAt) =>
          isApiKeyExpired(expiresAt)
            ? t("Expired on ", { defaultValue: "Expired on " })
            : null,
      }),
      createDateTableColumn<ApiKeySettingsTableRow>({
        accessorKey: "createdAt",
        header: t("Created", { defaultValue: "Created" }),
        hideBelowMd: true,
        enableResizing: false,
      }),
    ],
    [editNameAction, t],
  );

  const actions = useCallback<
    NonNullable<TableProps<ApiKeySettingsTableRow>["actions"]>
  >(
    (apiKey) => [
      {
        id: "delete",
        type: "item",
        title: t("Delete API key", { defaultValue: "Delete API key" }),
        icon: Trash,
        variant: "destructive",
        disabled: hasWriteAccess
          ? undefined
          : {
              reason: t("You do not have permission to delete this API key", {
                defaultValue:
                  "You do not have permission to delete this API key",
              }),
            },
        onClick: () => onDelete(apiKey),
      },
    ],
    [hasWriteAccess, onDelete, t],
  );

  return (
    <TableCard
      tableName="API keys"
      columnOrderKey="apiKeysColumnOrder-v2"
      columns={columns}
      actions={actions}
      search={{
        ...search,
        placeholder: t("Search by name", { defaultValue: "Search by name" }),
      }}
      filters={
        gatewayKeyFilter
          ? [toGatewayKeySettingsFilter(gatewayKeyFilter, t)]
          : undefined
      }
      {...tableProps}
    />
  );
}

function toGatewayKeySettingsFilter(
  { includeGatewayKeys, onIncludeGatewayKeysChange }: GatewayKeyFilter,
  t: ReturnType<typeof useTranslation<"settings">>["t"],
): SettingsTableFilter {
  return {
    type: "select",
    id: "gatewayKeys",
    label: t("Gateway keys", { defaultValue: "Gateway keys" }),
    placeholder: t("Exclude gateway keys", {
      defaultValue: "Exclude gateway keys",
    }),
    options: getGatewayKeyFilterOptions(t),
    value: includeGatewayKeys ? ALL_KEYS : EXCLUDE_GATEWAY_KEYS,
    onChange: (value) => onIncludeGatewayKeysChange(value === ALL_KEYS),
  };
}

type ApiKeySettingsTableProps = Pick<
  TableProps<ApiKeySettingsTableRow>,
  "data" | "loadingRowCount" | "noResultsMessage"
> & {
  editNameAction: {
    hasAccess: boolean;
    onClick: (apiKey: ApiKeySettingsTableRow) => void;
  };
  hasWriteAccess: boolean;
  onDelete: (apiKey: ApiKeySettingsTableRow) => void;
  search: { value: string; onChange: (value: string) => void };
  gatewayKeyFilter?: GatewayKeyFilter;
};

type GatewayKeyFilter = {
  includeGatewayKeys: boolean;
  onIncludeGatewayKeysChange: (includeGatewayKeys: boolean) => void;
};

type SettingsTableFilter = NonNullable<
  TableCardProps<ApiKeySettingsTableRow>["filters"]
>[number];
