/* eslint-disable @repo/no-length-as-boolean */
import { useTranslation } from "react-i18next";
import { useCallback, useMemo } from "react";
import { Pencil, Plus, Trash2 } from "@langfuse/icons";

import {
  TableCard,
  type TableCardProps,
} from "@/src/components/TableCard/TableCard";
import { type TableProps } from "@/src/components/design-system/table/Table";
import { createStatusTableColumn } from "@/src/components/design-system/table/columns/createStatusTableColumn";
import { createTextTableColumn } from "@/src/components/design-system/table/columns/createTextTableColumn";
import { type LangfuseColumnDef } from "@/src/components/table/types";
import { type RouterOutputs } from "@/src/utils/api";

export type WebCalloutEndpoint = RouterOutputs["webCallouts"]["all"][number];

export function WebCalloutSettingsTable({
  createAction,
  onEdit,
  onDelete,
  ...tableProps
}: Pick<TableProps<WebCalloutEndpoint>, "data" | "noResultsMessage"> & {
  createAction: { disabledReason?: string; onClick: () => void };
  onEdit: (endpoint: WebCalloutEndpoint) => void;
  onDelete: (endpoint: WebCalloutEndpoint) => void;
}) {
  const { t } = useTranslation("settings");
  const columns = useMemo<LangfuseColumnDef<WebCalloutEndpoint>[]>(
    () => [
      createTextTableColumn<WebCalloutEndpoint>({
        accessorKey: "name",
        header: "Name",
      }),
      createTextTableColumn<WebCalloutEndpoint>({
        accessorKey: "url",
        header: t("Endpoint", { defaultValue: "Endpoint" }),
        size: 576,
      }),
      createTextTableColumn<WebCalloutEndpoint>({
        accessorKey: "toastMessage",
        header: t("Toast message", { defaultValue: "Toast message" }),
      }),
      createTextTableColumn<WebCalloutEndpoint, string[]>({
        accessorKey: "requestHeaderKeys",
        header: t("Headers", { defaultValue: "Headers" }),
        mapValue: (headers) => (headers?.length ? headers.join(", ") : "None"),
      }),
      createStatusTableColumn<WebCalloutEndpoint, boolean>({
        accessorKey: "enabled",
        header: t("Status", { defaultValue: "Status" }),
        getStatus: (enabled) => (enabled ? "active" : "disabled"),
      }),
    ],
    [t],
  );

  const actions = useCallback<
    NonNullable<TableProps<WebCalloutEndpoint>["actions"]>
  >(
    (endpoint) => [
      {
        id: "edit",
        type: "item",
        title: t("Edit endpoint", { defaultValue: "Edit endpoint" }),
        icon: Pencil,
        onClick: () => onEdit(endpoint),
      },
      {
        id: "delete",
        type: "item",
        title: t("Delete endpoint", { defaultValue: "Delete endpoint" }),
        icon: Trash2,
        variant: "destructive",
        onClick: () => onDelete(endpoint),
      },
    ],
    [onEdit, onDelete, t],
  );

  const toolbarActions: TableCardProps<WebCalloutEndpoint>["toolbarActions"] = [
    {
      id: "add-endpoint",
      label: t("Add endpoint", { defaultValue: "Add endpoint" }),
      variant: "secondary",
      icon: <Plus size="base" aria-hidden="true" />,
      disabled: Boolean(createAction.disabledReason),
      title: createAction.disabledReason,
      onClick: createAction.onClick,
    },
  ];

  return (
    <TableCard
      tableName="Web callout endpoints"
      columns={columns}
      actions={actions}
      toolbarActions={toolbarActions}
      {...tableProps}
    />
  );
}
