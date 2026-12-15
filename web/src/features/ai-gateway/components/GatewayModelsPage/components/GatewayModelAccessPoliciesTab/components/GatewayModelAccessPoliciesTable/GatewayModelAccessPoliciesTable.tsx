import { type TFunction } from "i18next";
import { useGatewayTranslation } from "@/src/features/ai-gateway/hooks/useGatewayTranslation";
import { Pencil, Trash2 } from "@langfuse/icons";

import { Badge } from "@/src/components/design-system/Badge/Badge";
import type { PaginationBarProps } from "@/src/components/design-system/PaginationBar/PaginationBar";
import { SkeletonText } from "@/src/components/design-system/SkeletonText/SkeletonText";
import type { AsyncTableData } from "@/src/components/design-system/table/Table";
import { createBadgeListTableColumn } from "@/src/components/design-system/table/columns/createBadgeListTableColumn";
import { createTableColumn } from "@/src/components/design-system/table/columns/utils/createTableColumn";
import {
  TableCard,
  type TableCardProps,
} from "@/src/components/TableCard/TableCard";
import type { LangfuseColumnDef } from "@/src/components/table/types";
import { GATEWAY_REASONING_LEVEL_LABELS } from "@/src/features/ai-gateway/constants/gatewayModelAccessPolicies";
import { createGatewayAppliesToColumn } from "@/src/features/ai-gateway/fns/createGatewayAppliesToColumn";
import type { GatewayModelAccessPolicyRow } from "@/src/features/ai-gateway/types/gatewayModelAccessPolicy";

export type GatewayModelAccessPoliciesTableProps = {
  data: AsyncTableData<GatewayModelAccessPolicyRow[]>;
  selectColumn: LangfuseColumnDef<GatewayModelAccessPolicyRow>;
  multiSelect?: TableCardProps<GatewayModelAccessPolicyRow>["multiSelect"];
  search: { value: string; onChange: (value: string) => void };
  pagination: PaginationBarProps;
  onRowClick?: (row: GatewayModelAccessPolicyRow) => void;
  onEditPolicy: (policy: GatewayModelAccessPolicyRow) => void;
  onDeletePolicy: (policy: GatewayModelAccessPolicyRow) => void;
};

type PolicyModelBadge = {
  key: string;
  value: string;
};

type Translate = TFunction<"ai-gateway">;

function createPolicyNameColumn(t: Translate) {
  return createTableColumn<GatewayModelAccessPolicyRow, string>({
    accessorFn: (row) => row.name,
    id: "name",
    header: t("policy", { defaultValue: "Policy" }),
    size: 240,
    minSize: 160,
    enableResizing: false,
    loadingCell: <SkeletonText length={16} />,
    renderCell: (_name, { row }) => {
      const isDefaultPolicy = row.original.assignments.some(
        (assignment) => assignment.scope === "ORGANIZATION",
      );
      const showDefaultBadge =
        isDefaultPolicy && row.original.name.trim().toLowerCase() !== "default";
      return (
        <span className="ph-no-capture flex min-w-0 items-center gap-2">
          <span className="block truncate" title={row.original.name}>
            {row.original.name}
          </span>
          {showDefaultBadge ? (
            <Badge
              color="outline"
              size="sm"
              text={t("default", { defaultValue: "Default" })}
            />
          ) : null}
        </span>
      );
    },
  });
}

function toPolicyModelBadges(
  row: GatewayModelAccessPolicyRow,
  t: Translate,
): PolicyModelBadge[] {
  const { allowedModels: patterns, onlyPricedModels } = row;
  if (patterns.length === 0) {
    return [
      { key: "none", value: t("noModels", { defaultValue: "No models" }) },
    ];
  }
  if (patterns.length === 1 && patterns[0] === "*") {
    return [
      {
        key: "all",
        value: onlyPricedModels
          ? t("allPricedModels", { defaultValue: "All priced models" })
          : t("allModels", { defaultValue: "All models" }),
      },
    ];
  }
  return [
    ...patterns.map((pattern) => ({
      key: `pattern:${pattern}`,
      value:
        pattern === "*"
          ? t("allModels", { defaultValue: "All models" })
          : pattern,
    })),
    ...(onlyPricedModels
      ? [
          {
            key: "priced-only",
            value: t("pricedOnly", { defaultValue: "Priced only" }),
          },
        ]
      : []),
  ];
}

function createModelsColumn(t: Translate) {
  return createBadgeListTableColumn<
    GatewayModelAccessPolicyRow,
    PolicyModelBadge
  >({
    accessorFn: (row) => toPolicyModelBadges(row, t),
    id: "models",
    header: t("columnModels", { defaultValue: "Models" }),
    size: 340,
    minSize: 200,
    sensitive: true,
    enableResizing: false,
    getBadge: (item) => ({
      key: item.key,
      value: item.value,
      variant: "secondary",
    }),
  });
}

function toPolicyRequestOptionBadges(
  row: GatewayModelAccessPolicyRow,
  t: Translate,
): PolicyModelBadge[] {
  return [
    ...(!row.allowFastMode
      ? [
          {
            key: "no-fast-mode",
            value: t("noFastMode", { defaultValue: "No fast mode" }),
          },
        ]
      : []),
    ...(row.maxReasoningLevel !== null
      ? [
          {
            key: `max-reasoning:${row.maxReasoningLevel}`,
            value: t("reasoningAtMost", {
              defaultValue: "Reasoning ≤ {{level}}",
              level: GATEWAY_REASONING_LEVEL_LABELS[row.maxReasoningLevel],
            }),
          },
        ]
      : []),
  ];
}

function createRequestOptionsColumn(t: Translate) {
  return createBadgeListTableColumn<
    GatewayModelAccessPolicyRow,
    PolicyModelBadge
  >({
    accessorFn: (row) => toPolicyRequestOptionBadges(row, t),
    id: "requestOptions",
    header: t("requestOptions", { defaultValue: "Request options" }),
    size: 220,
    minSize: 160,
    enableResizing: false,
    getBadge: (item) => ({
      key: item.key,
      value: item.value,
      variant: "secondary",
    }),
  });
}

export function GatewayModelAccessPoliciesTable({
  data,
  selectColumn,
  multiSelect,
  search,
  pagination,
  onRowClick,
  onEditPolicy,
  onDeletePolicy,
}: GatewayModelAccessPoliciesTableProps) {
  const { t } = useGatewayTranslation();
  const isFiltered = search.value.trim().length > 0;
  const policyNameColumn = createPolicyNameColumn(t);
  const modelsColumn = createModelsColumn(t);
  const requestOptionsColumn = createRequestOptionsColumn(t);
  const appliesToColumn =
    createGatewayAppliesToColumn<GatewayModelAccessPolicyRow>({
      size: 280,
      showUnassignedWhenEmpty: true,
      t,
    });

  const sizedSelectColumn: LangfuseColumnDef<GatewayModelAccessPolicyRow> = {
    ...selectColumn,
    size: 40,
    minSize: 40,
    maxSize: 40,
    enableResizing: false,
  };

  const getRowActions = (row: GatewayModelAccessPolicyRow) => [
    {
      id: "edit",
      type: "item" as const,
      title: t("editPolicy", { defaultValue: "Edit policy" }),
      icon: Pencil,
      onClick: () => onEditPolicy(row),
    },
    {
      id: "delete",
      type: "item" as const,
      title: t("deletePolicy", { defaultValue: "Delete policy" }),
      icon: Trash2,
      variant: "destructive" as const,
      onClick: () => onDeletePolicy(row),
    },
  ];

  return (
    <TableCard
      tableName="gateway-model-access-policies"
      height="fill"
      columns={[
        sizedSelectColumn,
        policyNameColumn,
        modelsColumn,
        requestOptionsColumn,
        appliesToColumn,
      ]}
      data={data}
      actions={getRowActions}
      onRowClick={onRowClick}
      search={{
        ...search,
        placeholder: t("searchPolicies", { defaultValue: "Search policies" }),
      }}
      pagination={pagination}
      multiSelect={multiSelect}
      noResultsMessage={
        isFiltered
          ? t("noAccessPoliciesMatch", {
              defaultValue: "No access policies match your search.",
            })
          : t("noAccessPoliciesConfigured", {
              defaultValue:
                "No access policies configured. Callers cannot access any models until you add a policy.",
            })
      }
    />
  );
}
