import { useMemo } from "react";
import { useTranslation } from "react-i18next";
import { TrashIcon } from "@langfuse/icons";
import { TableCard } from "@/src/components/TableCard/TableCard";
import { type LangfuseColumnDef } from "@/src/components/table/types";
import { createTextTableColumn } from "@/src/components/design-system/table/columns/createTextTableColumn";
import { createButtonTableColumn } from "@/src/components/design-system/table/columns/createButtonTableColumn";
import { createBadgeTableColumn } from "@/src/components/design-system/table/columns/createBadgeTableColumn";
import { createDateTableColumn } from "@/src/components/design-system/table/columns/createDateTableColumn";
import {
  type AsyncTableData,
  type TableProps,
} from "@/src/components/design-system/table/Table";

export type DomainRowData = {
  id: string;
  domain: string;
  verifiedAt: Date | null;
  createdAt: Date;
  recordHost: string;
  recordValue: string;
};

export function VerifiedDomainsSettingsTable({
  data,
  verifyingDomainId,
  onDelete,
  onViewInstructions,
}: {
  data: AsyncTableData<DomainRowData[]>;
  verifyingDomainId: string | null;
  onDelete: (row: DomainRowData) => void;
  onViewInstructions: (row: DomainRowData) => void;
}) {
  const { t } = useTranslation("settings");
  const columns = useMemo<LangfuseColumnDef<DomainRowData>[]>(
    () => [
      createTextTableColumn<DomainRowData>({
        accessorKey: "domain",
        header: t("verifiedDomainsColumnDomain", { defaultValue: "Domain" }),
        enableResizing: false,
      }),
      createBadgeTableColumn<DomainRowData>({
        accessorFn: (row) =>
          row.verifiedAt
            ? t("verifiedDomainsStatusVerified", {
                defaultValue: "Verified",
              })
            : t("verifiedDomainsStatusPending", {
                defaultValue: "Pending verification",
              }),
        id: "status",
        header: t("verifiedDomainsColumnStatus", { defaultValue: "Status" }),
        enableResizing: false,
        range: "semantic",
        getBadge: (value) => ({
          value,
          variant:
            value ===
            t("verifiedDomainsStatusVerified", { defaultValue: "Verified" })
              ? "success"
              : "warning",
        }),
      }),
      createDateTableColumn<DomainRowData>({
        accessorKey: "createdAt",
        header: t("verifiedDomainsColumnAdded", { defaultValue: "Added" }),
        hideBelowMd: true,
        enableResizing: false,
      }),
      createButtonTableColumn<DomainRowData, string>({
        accessorFn: (row) => row.id,
        id: "verify",
        header: "",
        getButton: ({ row }) => ({
          text: t("verifiedDomainsVerify", { defaultValue: "Verify" }),
          onClick: () => onViewInstructions(row.original),
          loading: verifyingDomainId === row.original.id,
          disabled: Boolean(row.original.verifiedAt),
        }),
      }),
    ],
    [onViewInstructions, verifyingDomainId, t],
  );

  const actions: NonNullable<TableProps<DomainRowData>["actions"]> = (row) => [
    {
      id: "delete",
      type: "item",
      title: t("verifiedDomainsDelete", { defaultValue: "Delete" }),
      icon: TrashIcon,
      variant: "destructive",
      onClick: () => onDelete(row),
    },
  ];

  return (
    <TableCard
      tableName="Verified domains"
      columns={columns}
      actions={actions}
      data={data}
      noResultsMessage={t("verifiedDomainsNoResults", {
        defaultValue: "No domains added yet",
      })}
    />
  );
}
