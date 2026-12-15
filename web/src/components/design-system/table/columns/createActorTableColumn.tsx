import { type RowData } from "@tanstack/react-table";
import { Bot, KeyRound } from "@langfuse/icons";

import { getColumnTranslate } from "@/src/components/design-system/table/columns/utils/getColumnTranslation";
import {
  UserTableCell,
  type UserTableColumnValue,
} from "@/src/components/design-system/table/components/UserTableCell/UserTableCell";
import {
  createTableColumn,
  type TableColumnOptions,
} from "./utils/createTableColumn";

export type TableActor =
  | {
      type: "USER";
      body: UserTableColumnValue;
    }
  | {
      type: "API_KEY";
      body: { id?: string | null; publicKey?: string | null };
    }
  | {
      type: "SYSTEM";
      body: { name?: string | null };
    };

export function createActorTableColumn<TData extends RowData>({
  variant,
  emptyValue = "—",
  unknownUserValue,
  ...options
}: TableColumnOptions<TData, TableActor> & {
  variant: "avatar" | "text";
  emptyValue?: string;
  unknownUserValue?: string;
}) {
  const t = getColumnTranslate("table");
  const resolvedUnknownUserValue =
    unknownUserValue ?? t("unknownUser", { defaultValue: "Unknown user" });
  return createTableColumn<TData, TableActor>({
    ...options,
    loadingCell: <UserTableCell variant="loading" presentation={variant} />,
    renderCell: (actor) => {
      if (!actor) return <span>{emptyValue}</span>;

      if (actor.type === "SYSTEM") {
        const label =
          actor.body.name ?? t("system", { defaultValue: "System" });
        return (
          <span
            className="flex min-w-0 items-center gap-2"
            title={t("systemActorTitle", {
              defaultValue: "System: {{label}}",
              label,
            })}
          >
            <Bot size="base" color="muted" aria-hidden="true" />
            <span className="truncate font-mono" title={label}>
              {label}
            </span>
          </span>
        );
      }

      if (actor.type === "API_KEY") {
        const label = actor.body.publicKey ?? actor.body.id ?? emptyValue;
        return (
          <span
            className="flex min-w-0 items-center gap-2"
            title={t("apiKeyActorTitle", {
              defaultValue: "API key {{label}}",
              label,
            })}
          >
            <KeyRound size="base" color="muted" aria-hidden="true" />
            <span className="truncate font-mono" title={label}>
              {label}
            </span>
          </span>
        );
      }

      return (
        <UserTableCell
          user={actor.body}
          variant={variant}
          emptyValue={resolvedUnknownUserValue}
          avatarSize="sm"
        />
      );
    },
  });
}
