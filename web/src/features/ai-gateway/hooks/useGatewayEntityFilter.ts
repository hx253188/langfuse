import { useState } from "react";
import { keepPreviousData } from "@tanstack/react-query";

import type {
  GatewaySubjectFilterDropdownProps,
  GatewaySubjectFilterOption,
} from "@/src/features/ai-gateway/components/GatewaySubjectFilterDropdown/GatewaySubjectFilterDropdown";
import { useGatewayTranslation } from "@/src/features/ai-gateway/hooks/useGatewayTranslation";
import { api } from "@/src/utils/api";

const EMPTY_OPTIONS: GatewaySubjectFilterOption[] = [];

/** Server-backed searchable multi-select filter state for groups or users in AI Gateway tables. */
export function useGatewayEntityFilter({
  organizationId,
  kind,
  enabled,
  value,
  onChange,
}: {
  organizationId: string;
  kind: "groups" | "users";
  enabled: boolean;
  value: string[];
  onChange: (next: string[]) => void;
}): GatewaySubjectFilterDropdownProps {
  const { t } = useGatewayTranslation();
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [cachedLabels, setCachedLabels] = useState<Record<string, string>>({});

  const optionsQuery = api.aiGateway.searchFilterOptions.useQuery(
    {
      orgId: organizationId,
      kind,
      searchQuery: search || undefined,
    },
    {
      enabled: enabled && (open || value.length > 0),
      placeholderData: keepPreviousData,
    },
  );

  const options = optionsQuery.data ?? EMPTY_OPTIONS;
  const copy =
    kind === "groups"
      ? {
          ariaLabel: t("filterByGroups", { defaultValue: "Filter by groups" }),
          placeholder: t("groups", { defaultValue: "Groups" }),
          searchPlaceholder: t("searchGroups", {
            defaultValue: "Search groups",
          }),
          emptyMessage: t("noMatchingGroups", {
            defaultValue: "No matching groups.",
          }),
          singular: t("groupSingular", { defaultValue: "group" }),
          plural: t("groupPlural", { defaultValue: "groups" }),
        }
      : {
          ariaLabel: t("filterByUsers", { defaultValue: "Filter by users" }),
          placeholder: t("users", { defaultValue: "Users" }),
          searchPlaceholder: t("searchUsers", { defaultValue: "Search users" }),
          emptyMessage: t("noMatchingUsers", {
            defaultValue: "No matching users.",
          }),
          singular: t("userSingular", { defaultValue: "user" }),
          plural: t("userPlural", { defaultValue: "users" }),
        };
  const selectedLabel = formatSelectedLabel({
    value,
    options,
    cachedLabels,
    singular: copy.singular,
    plural: copy.plural,
  });

  const handleChange = (next: string[]) => {
    if (next.length > 0 && options.length > 0) {
      setCachedLabels((previous) => {
        let updated: Record<string, string> | null = null;
        for (const option of options) {
          if (
            next.includes(option.value) &&
            previous[option.value] !== option.label
          ) {
            if (!updated) updated = { ...previous };
            updated[option.value] = option.label;
          }
        }
        return updated ?? previous;
      });
    }
    onChange(next);
  };

  return {
    ariaLabel: copy.ariaLabel,
    placeholder: copy.placeholder,
    searchPlaceholder: copy.searchPlaceholder,
    emptyMessage: optionsQuery.isLoading
      ? t("loadingEllipsis", { defaultValue: "Loading…" })
      : copy.emptyMessage,
    value,
    selectedLabel,
    options,
    open,
    onOpenChange: setOpen,
    search,
    onSearchChange: setSearch,
    onChange: handleChange,
  };
}

function formatSelectedLabel({
  value,
  options,
  cachedLabels,
  singular,
  plural,
}: {
  value: string[];
  options: GatewaySubjectFilterOption[];
  cachedLabels: Record<string, string>;
  singular: string;
  plural: string;
}) {
  if (value.length === 0) return "";
  const optionLabelById = new Map(
    options.map((option) => [option.value, option.label]),
  );
  const resolved = value
    .map((id) => optionLabelById.get(id) ?? cachedLabels[id])
    .filter((label): label is string => Boolean(label));
  if (resolved.length === value.length) {
    return resolved.join(", ");
  }
  return `${value.length} ${value.length === 1 ? singular : plural}`;
}
