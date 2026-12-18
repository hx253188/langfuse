import { type TFunction } from "i18next";
import type { ReactNode } from "react";
import { useGatewayTranslation } from "@/src/features/ai-gateway/hooks/useGatewayTranslation";

import {
  Banner,
  type BannerAction,
} from "@/src/components/design-system/Banner/Banner";
import { GATEWAY_BUDGETS_DOCS_URL } from "@/src/features/ai-gateway/constants/gatewayDocsUrls";
import { GATEWAY_PAGE_SLUGS } from "@/src/features/ai-gateway/constants/gatewayPageSlugs";
import { formatGatewaySpendBudgetResetsAt } from "@/src/features/ai-gateway/fns/formatGatewaySpendBudgetResetsAt";
import { buildGatewayPagePath } from "@/src/features/ai-gateway/fns/gatewayUrls/buildGatewayPagePath";
import type { RouterOutputs } from "@/src/utils/api";

type Translate = TFunction<"ai-gateway">;

function aboutBudgetsAction(t: Translate): BannerAction {
  return {
    text: t("aboutBudgets", { defaultValue: "About budgets" }),
    href: GATEWAY_BUDGETS_DOCS_URL,
  };
}

export type GatewayBudgetExceededBannerProps = {
  organizationId: string;
  page: "overview" | "budgets" | "apiKeys";
  canManageGateway: boolean;
  exceeded: NonNullable<
    RouterOutputs["aiGateway"]["getBudgetStatus"]["exceeded"]
  >;
};

export function GatewayBudgetExceededBanner({
  organizationId,
  page,
  canManageGateway,
  exceeded,
}: GatewayBudgetExceededBannerProps) {
  const { t } = useGatewayTranslation();
  const { title, body, actions } = describeExceededBanner({
    organizationId,
    page,
    canManageGateway,
    exceeded,
    t,
  });

  return (
    <Banner variant="warning" title={title} actions={actions}>
      {body}
    </Banner>
  );
}

function describeExceededBanner({
  organizationId,
  page,
  canManageGateway,
  exceeded,
  t,
}: GatewayBudgetExceededBannerProps & { t: Translate }): {
  title: string;
  body: ReactNode;
  actions: BannerAction[];
} {
  switch (exceeded.scope) {
    case "ORGANIZATION":
      return describeOrganizationBudget({
        organizationId,
        page,
        canManageGateway,
        resetsAt: formatGatewaySpendBudgetResetsAt(exceeded.interval),
        t,
      });
    case "GROUP":
      return describeGroupBudget(
        exceeded.groupName,
        formatGatewaySpendBudgetResetsAt(exceeded.interval),
        t,
      );
    case "USER":
      return describeUserBudget(
        formatGatewaySpendBudgetResetsAt(exceeded.interval),
        t,
      );
    case "API_KEY":
      return describeApiKeyBudget({
        organizationId,
        page,
        exceededCount: exceeded.exceededCount,
        key: exceeded.key,
        t,
      });
  }
}

function describeOrganizationBudget({
  organizationId,
  page,
  canManageGateway,
  resetsAt,
  t,
}: {
  organizationId: string;
  page: GatewayBudgetExceededBannerProps["page"];
  canManageGateway: boolean;
  resetsAt: string | undefined;
  t: Translate;
}) {
  if (canManageGateway) {
    const actions: BannerAction[] =
      page === "budgets"
        ? [aboutBudgetsAction(t)]
        : [
            {
              text: t("manageBudget", { defaultValue: "Manage budget" }),
              href: buildGatewayPagePath(
                organizationId,
                GATEWAY_PAGE_SLUGS.budgets,
              ),
            },
            aboutBudgetsAction(t),
          ];
    const body = resetsAt
      ? t("orgBudgetReachedManagerResets", {
          defaultValue:
            "AI Gateway requests in this organization are rejected until the budget resets on {{resetsAt}}. Increase or remove the budget to resume traffic sooner.",
          resetsAt,
        })
      : t("orgBudgetReachedManager", {
          defaultValue:
            "AI Gateway requests in this organization are rejected until you increase or remove the budget.",
        });

    return {
      title: t("organizationBudgetReached", {
        defaultValue: "Organization budget reached",
      }),
      body,
      actions,
    };
  }

  const body = resetsAt
    ? t("orgBudgetReachedMemberResets", {
        defaultValue:
          "AI Gateway requests are rejected until the organization budget resets on {{resetsAt}}. Contact an organization admin to increase the budget sooner.",
        resetsAt,
      })
    : t("orgBudgetReachedMember", {
        defaultValue:
          "AI Gateway requests are rejected because the organization budget has been reached. Contact an organization admin to increase or remove the budget.",
      });

  return {
    title: t("organizationBudgetReached", {
      defaultValue: "Organization budget reached",
    }),
    body,
    actions: [aboutBudgetsAction(t)],
  };
}

function describeGroupBudget(
  groupName: string,
  resetsAt: string | undefined,
  t: Translate,
) {
  const ending = resetsAt
    ? t("groupBudgetRejectedResets", {
        defaultValue:
          " are rejected until the group budget resets on {{resetsAt}}. Contact an organization admin to reset or increase it sooner.",
        resetsAt,
      })
    : t("groupBudgetRejected", {
        defaultValue:
          " are rejected until an organization admin resets or increases the group budget.",
      });

  return {
    title: t("groupBudgetReached", { defaultValue: "Group budget reached" }),
    body: (
      <>
        {t("requestsFromMembersOf", {
          defaultValue: 'Requests from members of "',
        })}
        <span className="ph-no-capture">{groupName}</span>
        &quot;{ending}
      </>
    ),
    actions: [aboutBudgetsAction(t)],
  };
}

function describeUserBudget(resetsAt: string | undefined, t: Translate) {
  const body = resetsAt
    ? t("userBudgetRejectedResets", {
        defaultValue:
          "Requests with your gateway keys are rejected until your budget resets on {{resetsAt}}. Contact an organization admin to reset or increase it sooner.",
        resetsAt,
      })
    : t("userBudgetRejected", {
        defaultValue:
          "Requests with your gateway keys are rejected until an organization admin resets or increases your budget.",
      });

  return {
    title: t("userBudgetReached", {
      defaultValue: "Your user budget has been reached",
    }),
    body,
    actions: [aboutBudgetsAction(t)],
  };
}

function describeApiKeyBudget({
  organizationId,
  page,
  exceededCount,
  key,
  t,
}: {
  organizationId: string;
  page: GatewayBudgetExceededBannerProps["page"];
  exceededCount: number;
  key: Extract<
    GatewayBudgetExceededBannerProps["exceeded"],
    { scope: "API_KEY" }
  >["key"];
  t: Translate;
}) {
  const actions: BannerAction[] =
    page === "apiKeys"
      ? [aboutBudgetsAction(t)]
      : [
          {
            text: t("viewGatewayKeys", {
              defaultValue: "View gateway keys",
            }),
            href: buildGatewayPagePath(
              organizationId,
              GATEWAY_PAGE_SLUGS.apiKeys,
            ),
          },
          aboutBudgetsAction(t),
        ];

  if (!key) {
    return {
      title: t("nGatewayKeyBudgetsReached", {
        defaultValue: "{{keyCount}} gateway key budgets reached",
        keyCount: exceededCount,
      }),
      body: t("nGatewayKeyBudgetsReachedBody", {
        defaultValue:
          "Requests with {{keyCount}} of your gateway keys are rejected until their budgets reset or are updated.",
        keyCount: exceededCount,
      }),
      actions,
    };
  }

  const resetsAt = formatGatewaySpendBudgetResetsAt(key.interval);
  const ending = getSingleKeyEnding(resetsAt, key.canManageBudget, t);

  return {
    title: t("gatewayKeyBudgetReached", {
      defaultValue: "Gateway key budget reached",
    }),
    body: (
      <>
        {t("requestsWithKey", { defaultValue: 'Requests with "' })}
        <span className="ph-no-capture">{key.name}</span>
        &quot;{ending}
      </>
    ),
    actions,
  };
}

function getSingleKeyEnding(
  resetsAt: string | undefined,
  canManageBudget: boolean,
  t: Translate,
) {
  if (canManageBudget) {
    return resetsAt
      ? t("singleKeyRejectedResetsManager", {
          defaultValue:
            " are rejected until its budget resets on {{resetsAt}}. Reset or increase the budget to resume sooner.",
          resetsAt,
        })
      : t("singleKeyRejectedManager", {
          defaultValue: " are rejected until you reset or increase its budget.",
        });
  }

  return resetsAt
    ? t("singleKeyRejectedResetsMember", {
        defaultValue:
          " are rejected until its budget resets on {{resetsAt}}. Contact an organization admin to reset or increase it sooner.",
        resetsAt,
      })
    : t("singleKeyRejectedMember", {
        defaultValue:
          " are rejected until an organization admin resets or increases its budget.",
      });
}
