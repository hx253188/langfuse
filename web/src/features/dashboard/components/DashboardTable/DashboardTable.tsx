import { useCallback, useMemo } from "react";
import { useTranslation } from "react-i18next";
import { Copy, Edit, Trash2 } from "@langfuse/icons";

import {
  Table,
  type TableProps,
} from "@/src/components/design-system/table/Table";
import { createBadgeTableColumn } from "@/src/components/design-system/table/columns/createBadgeTableColumn";
import { createDateTableColumn } from "@/src/components/design-system/table/columns/createDateTableColumn";
import { createLinkTableColumn } from "@/src/components/design-system/table/columns/createLinkTableColumn";
import { createTextTableColumn } from "@/src/components/design-system/table/columns/createTextTableColumn";
import { type LangfuseColumnDef } from "@/src/components/table/types";

export type DashboardTableRow = {
  id: string;
  name: string;
  description: string;
  createdAt: Date;
  updatedAt: Date;
  owner: "PROJECT" | "LANGFUSE";
};

export function DashboardTable({
  hasAccess,
  onClone,
  onDelete,
  onEdit,
  projectId,
  ...tableProps
}: Pick<
  TableProps<DashboardTableRow>,
  | "data"
  | "loadingRowCount"
  | "noResultsMessage"
  | "onRowClick"
  | "orderBy"
  | "setOrderBy"
  | "topBorder"
> & {
  hasAccess: boolean;
  onClone: (dashboard: DashboardTableRow) => void;
  onDelete: (dashboard: DashboardTableRow) => void;
  onEdit: (dashboard: DashboardTableRow) => void;
  projectId: string;
}) {
  const { t } = useTranslation("dashboards");
  const columns = useMemo<LangfuseColumnDef<DashboardTableRow>[]>(
    () => [
      createLinkTableColumn<DashboardTableRow>({
        accessorKey: "name",
        header: "Name",
        enableSorting: true,
        size: 200,
        getCell: (name, { row }) => {
          if (!name) return undefined;

          return {
            type: "link",
            props: {
              path: `/project/${projectId}/dashboards/${encodeURIComponent(row.original.id)}`,
              value: name,
            },
          };
        },
      }),
      createTextTableColumn<DashboardTableRow>({
        accessorKey: "description",
        header: "Description",
        size: 300,
      }),
      createBadgeTableColumn<DashboardTableRow>({
        range: "decorative",
        id: "ownerTag",
        accessorFn: (row) =>
          row.owner === "LANGFUSE" ? "Melwatch" : "Project",
        header: "Owner",
        size: 80,
        getBadge: (owner) => ({
          value: owner,
          variant: owner === "Melwatch" ? "teal" : "blue",
        }),
      }),
      createDateTableColumn<DashboardTableRow>({
        accessorKey: "createdAt",
        header: "Created At",
        enableSorting: true,
        mode: "relative",
        size: 80,
      }),
      createDateTableColumn<DashboardTableRow>({
        accessorKey: "updatedAt",
        header: "Updated At",
        enableSorting: true,
        mode: "relative",
        size: 80,
      }),
    ],
    [projectId],
  );
  const actions = useCallback<
    NonNullable<TableProps<DashboardTableRow>["actions"]>
  >(
    (dashboard) => [
      {
        id: "edit",
        type: "item",
        title: t("actions.edit", { defaultValue: "Edit" }),
        icon: Edit,
        disabled: hasAccess
          ? undefined
          : {
              reason: t("actions.editNoPermission", {
                defaultValue: "You do not have permission to edit dashboards",
              }),
            },
        onClick: () => onEdit(dashboard),
      },
      {
        id: "clone",
        type: "item",
        title: t("actions.clone", { defaultValue: "Clone" }),
        icon: Copy,
        disabled: hasAccess
          ? undefined
          : {
              reason: t("actions.cloneNoPermission", {
                defaultValue: "You do not have permission to clone dashboards",
              }),
            },
        onClick: () => onClone(dashboard),
      },
      ...(dashboard.owner === "PROJECT"
        ? [
            { id: "delete-separator", type: "separator" as const },
            {
              id: "delete",
              type: "item" as const,
              title: t("actions.delete", { defaultValue: "Delete" }),
              icon: Trash2,
              variant: "destructive" as const,
              disabled: hasAccess
                ? undefined
                : {
                    reason: t("actions.deleteNoPermission", {
                      defaultValue:
                        "You do not have permission to delete dashboards",
                    }),
                  },
              onClick: () => onDelete(dashboard),
            },
          ]
        : []),
    ],
    [hasAccess, onClone, onDelete, onEdit, t],
  );

  return (
    <Table
      tableName="dashboards"
      columns={columns}
      actions={actions}
      noResultsMessage={t("table.noResults", { defaultValue: "No results." })}
      {...tableProps}
    />
  );
}
