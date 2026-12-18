import { type TFunction } from "i18next";
import { type ReactNode, useState } from "react";
import { useGatewayTranslation } from "@/src/features/ai-gateway/hooks/useGatewayTranslation";

import { Banner } from "@/src/components/design-system/Banner/Banner";
import { Dialog } from "@/src/components/design-system/Dialog/Dialog";
import { DialogController } from "@/src/components/design-system/DialogController/DialogController";
import { useResetGatewayBudget } from "@/src/features/ai-gateway/hooks/useResetGatewayBudget";
import type { AiGatewayEventMap } from "@/src/features/ai-gateway/types/aiGatewayAnalytics";
import { usePostHogClientCapture } from "@/src/features/posthog-analytics/usePostHogClientCapture";
import type { RouterInputs } from "@/src/utils/api";

type ResetBudgetScope = RouterInputs["aiGateway"]["resetSpendLimit"]["scope"];
type ResetBudgetSurface =
  AiGatewayEventMap["ai_gateway:budget_reset"]["surface"];

export type GatewayResetBudgetTarget = {
  scope: ResetBudgetScope;
  subjectId: string;
  name: string;
  /** True when the subject currently inherits a group or organization default budget rather than having its own. */
  isDefault: boolean;
  /** Non-null when a user currently inherits a group's per-member budget. */
  groupName?: string | null;
};

type GatewayResetBudgetDialogControllerProps = {
  organizationId: string;
  surface: ResetBudgetSurface;
  children: (control: {
    openDialog: (target: GatewayResetBudgetTarget) => void;
  }) => ReactNode;
};

const titles: Record<ResetBudgetScope, string> = {
  API_KEY: "Reset key budget?",
  USER: "Reset user budget?",
  GROUP: "Reset group budget?",
  GROUP_MEMBER_DEFAULT: "Reset member default budget?",
};

/** Confirms and resets the current period's spend for one gateway key or user budget. */
export function GatewayResetBudgetDialogController({
  organizationId,
  surface,
  children,
}: GatewayResetBudgetDialogControllerProps) {
  const { t } = useGatewayTranslation();
  const { resetBudget, mutation } = useResetGatewayBudget(organizationId);
  const capture = usePostHogClientCapture();
  const [confirming, setConfirming] = useState(false);
  const loading = mutation.isPending || confirming;
  const error = mutation.error?.message;

  const handleBeforeClose = () => !loading;

  const handleAfterDismiss = () => {
    mutation.reset();
  };

  const handleConfirm = async (
    target: GatewayResetBudgetTarget,
    closeDialog: () => void,
  ) => {
    if (loading) return;
    setConfirming(true);
    try {
      await resetBudget({
        scope: target.scope,
        subjectId: target.subjectId,
      });
      capture("ai_gateway:budget_reset", {
        orgId: organizationId,
        scope: target.scope,
        surface,
      });
    } catch {
      return;
    } finally {
      setConfirming(false);
    }
    closeDialog();
  };

  return (
    <DialogController<GatewayResetBudgetTarget>
      onBeforeClose={handleBeforeClose}
      onDismiss={handleAfterDismiss}
      renderDialog={({ state, closeDialog }) => (
        <Dialog
          title={getResetTitle(state, t)}
          noCapture
          actions={[
            {
              label: t("resetBudget", { defaultValue: "Reset budget" }),
              variant: "default",
              loading,
              onClick: () => handleConfirm(state, closeDialog),
            },
          ]}
        >
          <Dialog.Body>
            <p className="text-muted-foreground text-sm">
              {getResetDescription(state, t)}
            </p>
            {error ? (
              <Banner
                variant="error"
                title={t("error", { defaultValue: "Error" })}
              >
                <p className="whitespace-pre-wrap">{error}</p>
              </Banner>
            ) : null}
          </Dialog.Body>
        </Dialog>
      )}
    >
      {({ openDialog }) => children({ openDialog })}
    </DialogController>
  );
}

type Translate = TFunction<"ai-gateway">;

function getResetTitle(target: GatewayResetBudgetTarget, t: Translate) {
  return t(`resetBudgetTitle.${target.scope}`, {
    defaultValue: titles[target.scope],
  });
}

function getResetDescription(target: GatewayResetBudgetTarget, t: Translate) {
  if (target.scope === "GROUP") {
    return t("resetGroupBudgetDescription", {
      defaultValue:
        "Resets {{name}}'s shared group spend to $0 for this period. The group's budget limit stays unchanged.",
      name: target.name,
    });
  }
  if (target.scope === "GROUP_MEMBER_DEFAULT") {
    return t("resetGroupMemberDefaultDescription", {
      defaultValue:
        "Resets spend to $0 for this period for all members of {{name}} using this group's member default budget. The limit stays unchanged.",
      name: target.name,
    });
  }
  if (target.scope === "USER") {
    if (target.isDefault) {
      if (target.groupName) {
        return t("resetUserGroupDefaultDescription", {
          defaultValue:
            "Resets {{name}}'s spend to $0 for this period. This creates a custom budget at {{groupName}}'s current budget limit, so future group budget changes won't apply to them.",
          name: target.name,
          groupName: target.groupName,
        });
      }
      return t("resetUserDefaultDescription", {
        defaultValue:
          "Resets {{name}}'s spend to $0 for this period. This creates a custom budget at the current default limit, so future default changes won't apply to them.",
        name: target.name,
      });
    }
    return t("resetUserBudgetDescription", {
      defaultValue:
        "Resets {{name}}'s spend to $0 for this period. Their budget limit stays unchanged.",
      name: target.name,
    });
  }
  if (target.isDefault) {
    return t("resetKeyDefaultDescription", {
      defaultValue:
        "Resets {{name}}'s spend to $0 for this period. This creates a custom budget at the current default limit, so future default changes won't apply to it.",
      name: target.name,
    });
  }
  return t("resetKeyBudgetDescription", {
    defaultValue:
      "Resets {{name}}'s spend to $0 for this period. Its budget limit stays unchanged.",
    name: target.name,
  });
}
