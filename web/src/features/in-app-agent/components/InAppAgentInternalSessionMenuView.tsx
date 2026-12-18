"use client";

import {
  Check,
  Copy,
  SquareArrowOutUpRight,
  type IconComponent,
  Link,
  MoreHorizontal,
} from "@langfuse/icons";

import {
  DropdownMenu,
  type DropdownMenuItemDefinition,
} from "@/src/components/design-system/DropdownMenu/DropdownMenu";
import { Button } from "@/src/components/ui/button";
import { env } from "@/src/env.mjs";
import { useTranslation } from "react-i18next";
import { useCopyToClipboard } from "@/src/hooks/useCopyToClipboard";
import { type RouterOutputs } from "@/src/utils/api";

type TelemetryProjectQuery = {
  data: RouterOutputs["inAppAgent"]["telemetryProject"] | undefined;
  isError: boolean;
  isPending: boolean;
};

type SessionLink = { path: string } | { path: null; disabledReason: string };

type CopyText = (text: string) => void;

function resolveSessionLink(
  conversationId: string,
  { data, isError, isPending }: TelemetryProjectQuery,
  t: ReturnType<typeof useTranslation<"in-app-agent">>["t"],
): SessionLink {
  if (isPending) {
    return {
      path: null,
      disabledReason: t("internalMenuLoadingProject", {
        defaultValue: "Loading the telemetry project.",
      }),
    };
  }
  if (isError || !data) {
    return {
      path: null,
      disabledReason: t("internalMenuProjectLoadFailed", {
        defaultValue: "Could not load the telemetry project.",
      }),
    };
  }
  if (!data.projectId) {
    return {
      path: null,
      disabledReason: t("internalMenuNoTelemetry", {
        defaultValue:
          "Halo telemetry is not recorded for this organization or instance.",
      }),
    };
  }
  return {
    path: `/project/${encodeURIComponent(data.projectId)}/sessions/${encodeURIComponent(conversationId)}`,
  };
}

// A disabled button, not a placeholder link, so middle-click cannot open a tab.
function disabledItem(
  item: { id: string; title: string; icon: IconComponent },
  reason: string,
): DropdownMenuItemDefinition {
  return {
    ...item,
    type: "item",
    disabled: { reason },
    onClick: () => undefined,
  };
}

function getCopySessionIdItem(
  conversationId: string,
  copy: CopyText,
  t: ReturnType<typeof useTranslation<"in-app-agent">>["t"],
): DropdownMenuItemDefinition {
  return {
    type: "item",
    id: "copy-session-id",
    title: t("copySessionId", { defaultValue: "Copy session ID" }),
    icon: Copy,
    onClick: () => {
      copy(conversationId);
    },
  };
}

function getCopySessionLinkItem(
  link: SessionLink,
  copy: CopyText,
  t: ReturnType<typeof useTranslation<"in-app-agent">>["t"],
): DropdownMenuItemDefinition {
  const item = {
    id: "copy-session-link",
    title: t("copySessionLink", { defaultValue: "Copy session link" }),
    icon: Link,
  };
  if (link.path === null) {
    return disabledItem(item, link.disabledReason);
  }
  const { path } = link;
  return {
    ...item,
    type: "item",
    onClick: () => {
      copy(
        `${window.location.origin}${env.NEXT_PUBLIC_BASE_PATH ?? ""}${path}`,
      );
    },
  };
}

function getOpenSessionItem(
  link: SessionLink,
  t: ReturnType<typeof useTranslation<"in-app-agent">>["t"],
): DropdownMenuItemDefinition {
  const item = {
    id: "open-session",
    title: t("openSessionInLangfuse", {
      defaultValue: "Open session in Melwatch",
    }),
    icon: SquareArrowOutUpRight,
  };
  if (link.path === null) {
    return disabledItem(item, link.disabledReason);
  }
  return { ...item, type: "item", href: link.path, linkTarget: "_blank" };
}

/**
 * `telemetryProject` is null where assistant sessions must not be linked
 * (the HIPAA region); the menu then offers only the session ID. Copying
 * closes the menu, so the trigger briefly shows a checkmark instead.
 */
export function InAppAgentInternalSessionMenuView({
  conversationId,
  telemetryProject,
}: {
  conversationId: string;
  telemetryProject: TelemetryProjectQuery | null;
}) {
  const { t } = useTranslation("in-app-agent");
  const { copy, isCopied } = useCopyToClipboard({ successDuration: 1_500 });
  const copyText: CopyText = (text) => {
    copy(text).catch(() => undefined);
  };
  const sessionLink = telemetryProject
    ? resolveSessionLink(conversationId, telemetryProject, t)
    : null;
  const items: DropdownMenuItemDefinition[] = [
    getCopySessionIdItem(conversationId, copyText, t),
    ...(sessionLink
      ? [
          getCopySessionLinkItem(sessionLink, copyText, t),
          getOpenSessionItem(sessionLink, t),
        ]
      : []),
  ];

  return (
    <DropdownMenu
      ariaLabel={t("internalSessionActions", {
        defaultValue: "Internal session actions",
      })}
      internal
      items={items}
      placement="bottom-start"
    >
      {({ getTriggerProps }) => (
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="size-6 shrink-0"
          aria-label={t("internalSessionActions", {
            defaultValue: "Internal session actions",
          })}
          {...getTriggerProps()}
        >
          {isCopied ? (
            <Check size="base" color="default" aria-label="Copied" />
          ) : (
            <MoreHorizontal size="base" color="default" />
          )}
        </Button>
      )}
    </DropdownMenu>
  );
}
