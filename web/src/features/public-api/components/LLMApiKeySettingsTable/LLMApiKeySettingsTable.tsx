/* eslint-disable react/no-unstable-nested-components */
import { useCallback, useMemo, type ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { Pencil, PlusIcon, Route, Trash } from "@langfuse/icons";
import { SiAnthropic, SiOpenai } from "@langfuse/icons/si";
import { LLMAdapter } from "@langfuse/shared";

import { Badge } from "@/src/components/design-system/Badge/Badge";
import { Tooltip } from "@/src/components/design-system/Tooltip/Tooltip";
import { type TableProps } from "@/src/components/design-system/table/Table";
import { createTextTableColumn } from "@/src/components/design-system/table/columns/createTextTableColumn";
import {
  TableCard,
  type TableCardProps,
} from "@/src/components/TableCard/TableCard";
import { type LangfuseColumnDef } from "@/src/components/table/types";
import type { LlmApiKeyListItem } from "@/src/features/public-api/components/CreateLLMApiKeyForm";

export type LLMApiKeySettingsTableRow = LlmApiKeyListItem & {
  overriddenByProject?: boolean;
};

export function LLMApiKeySettingsTable({
  actionsDisabledReason,
  createAction,
  deleteAction,
  emptyState,
  tableName = "LLM connections",
  updateAction,
  ...tableProps
}: Pick<
  TableProps<LLMApiKeySettingsTableRow>,
  "actionsDisabledReason" | "data" | "loadingRowCount"
> & {
  createAction: { hasAccess: boolean; label: string; onClick: () => void };
  deleteAction: {
    hasAccess: boolean;
    onClick: (apiKey: LLMApiKeySettingsTableRow) => void;
  };
  emptyState: ReactNode;
  updateAction: {
    hasAccess: boolean;
    onClick: (apiKey: LLMApiKeySettingsTableRow) => void;
  };
  tableName?: string;
  toolbarContent?: ReactNode;
}) {
  const showExtraHeaderKeys =
    tableProps.data.status === "success" &&
    tableProps.data.data.some((apiKey) => apiKey.extraHeaderKeys.length > 0);
  const { t } = useTranslation("settings");

  const columns = useMemo<LangfuseColumnDef<LLMApiKeySettingsTableRow>[]>(
    () => [
      {
        accessorKey: "provider",
        header: t("connectionColumnProvider", { defaultValue: "Provider" }),
        enableResizing: false,
        cell: ({ row }) => (
          <div className="flex items-center gap-2">
            <span>{row.original.provider}</span>
            {row.original.overriddenByProject ? (
              <Tooltip
                label={t("connectionOverrideTooltip", {
                  defaultValue:
                    "This project connection overrides the organization secret with the same name.",
                })}
              >
                {({ getTriggerProps }) => (
                  <span {...getTriggerProps()}>
                    <Badge
                      text={t("connectionOverrideBadge", {
                        defaultValue: "Override",
                      })}
                      size="sm"
                      color="filled"
                    />
                  </span>
                )}
              </Tooltip>
            ) : null}
          </div>
        ),
      },
      {
        accessorKey: "adapter",
        header: t("connectionColumnAdapter", { defaultValue: "Adapter" }),
        enableResizing: false,
        cell: ({ row }) => <AdapterName adapter={row.original.adapter} />,
      },
      createTextTableColumn<LLMApiKeySettingsTableRow>({
        accessorKey: "baseURL",
        header: t("connectionColumnBaseUrl", { defaultValue: "Base URL" }),
        nullValue: t("connectionBaseUrlDefault", { defaultValue: "default" }),
        enableResizing: false,
      }),
      createTextTableColumn<LLMApiKeySettingsTableRow>({
        accessorKey: "displaySecretKey",
        header: t("connectionColumnApiKey", { defaultValue: "API Key" }),
        enableResizing: false,
      }),
      ...(showExtraHeaderKeys
        ? [
            createTextTableColumn<LLMApiKeySettingsTableRow, string[]>({
              accessorKey: "extraHeaderKeys",
              header: t("connectionColumnExtraHeaders", {
                defaultValue: "Extra headers",
              }),
              mapValue: (value) => value?.join(", "),
              enableResizing: false,
            }),
          ]
        : []),
    ],
    [showExtraHeaderKeys, t],
  );

  const actions = useCallback<
    NonNullable<TableProps<LLMApiKeySettingsTableRow>["actions"]>
  >(
    (apiKey) => {
      if (!updateAction.hasAccess && !deleteAction.hasAccess) {
        return [];
      }
      return [
        {
          id: "edit",
          type: "item",
          title: t("editConnection", { defaultValue: "Edit connection" }),
          icon: Pencil,
          disabled: updateAction.hasAccess
            ? undefined
            : {
                reason: t("noPermissionEditConnection", {
                  defaultValue:
                    "You do not have permission to edit this connection",
                }),
              },
          onClick: () => updateAction.onClick(apiKey),
        },
        {
          id: "delete",
          type: "item",
          title: t("deleteConnection", { defaultValue: "Delete connection" }),
          icon: Trash,
          variant: "destructive",
          disabled: deleteAction.hasAccess
            ? undefined
            : {
                reason: t("noPermissionDeleteConnection", {
                  defaultValue:
                    "You do not have permission to delete this connection",
                }),
              },
          onClick: () => deleteAction.onClick(apiKey),
        },
      ];
    },
    [deleteAction, updateAction, t],
  );

  const toolbarActions: TableCardProps<LLMApiKeySettingsTableRow>["toolbarActions"] =
    createAction.hasAccess
      ? [
          {
            id: "add-connection",
            label: createAction.label,
            variant: "secondary",
            icon: <PlusIcon size="base" aria-hidden="true" />,
            onClick: createAction.onClick,
          },
        ]
      : undefined;

  return (
    <TableCard
      tableName={tableName}
      columns={columns}
      actions={actions}
      actionsDisabledReason={actionsDisabledReason}
      emptyState={emptyState}
      toolbarActions={toolbarActions}
      onRowClick={updateAction.hasAccess ? updateAction.onClick : undefined}
      {...tableProps}
    />
  );
}

const adapterLabels: Record<LLMAdapter, string> = {
  [LLMAdapter.Anthropic]: "Anthropic",
  [LLMAdapter.OpenAI]: "OpenAI",
  [LLMAdapter.Azure]: "Azure OpenAI",
  [LLMAdapter.Bedrock]: "Amazon Bedrock",
  [LLMAdapter.VertexAI]: "Vertex AI",
  [LLMAdapter.GoogleAIStudio]: "Google AI Studio",
  [LLMAdapter.TypeSafe]: "Type-safe",
};

function AdapterName({ adapter }: { adapter: LLMAdapter }) {
  return (
    <div className="flex items-center gap-2">
      <span className="bg-muted flex size-7 items-center justify-center rounded-md border">
        <AdapterIcon adapter={adapter} />
      </span>
      <span>{adapterLabels[adapter]}</span>
    </div>
  );
}

function AdapterIcon({ adapter }: { adapter: LLMAdapter }) {
  if (adapter === LLMAdapter.OpenAI || adapter === LLMAdapter.Azure) {
    return <SiOpenai size="base" aria-hidden="true" />;
  }
  if (adapter === LLMAdapter.Anthropic) {
    return <SiAnthropic size="base" aria-hidden="true" />;
  }
  return <Route size="base" aria-hidden="true" />;
}
