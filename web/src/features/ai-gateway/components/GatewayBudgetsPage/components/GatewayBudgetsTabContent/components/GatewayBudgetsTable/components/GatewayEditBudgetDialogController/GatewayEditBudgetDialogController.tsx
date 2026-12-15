import { type TFunction } from "i18next";
import type { ReactNode } from "react";
import { useGatewayTranslation } from "@/src/features/ai-gateway/hooks/useGatewayTranslation";

import { DialogController } from "@/src/components/design-system/DialogController/DialogController";
import { GatewayBudgetDialog } from "@/src/features/ai-gateway/components/GatewayBudgetsPage/components/GatewayBudgetDialog/GatewayBudgetDialog";
import {
  GATEWAY_SPEND_TABS,
  type GatewaySpendTab,
} from "@/src/features/ai-gateway/components/GatewayBudgetsPage/constants/gatewaySpendTabs";
import {
  type GatewayBudgetTarget,
  useSetGatewayBudgets,
} from "@/src/features/ai-gateway/components/GatewayBudgetsPage/hooks/useSetGatewayBudgets";
import { useCaptureGatewayBudgetChange } from "@/src/features/ai-gateway/hooks/useCaptureGatewayBudgetChange";
import { useGatewayDefaultBudget } from "@/src/features/ai-gateway/hooks/useGatewayDefaultBudget";
import { useGatewaySettingsAccess } from "@/src/features/ai-gateway/hooks/useGatewaySettingsAccess";
import { GATEWAY_PAGE_SLUGS } from "@/src/features/ai-gateway/constants/gatewayPageSlugs";
import { buildGatewayPagePath } from "@/src/features/ai-gateway/fns/gatewayUrls/buildGatewayPagePath";
import type { GatewaySpendLimit } from "@/src/features/ai-gateway/types/gatewaySpendLimit";

export type GatewayEditedBudgets = {
  tab: GatewaySpendTab;
  /** Overrides the tab scope on the Groups tab to edit either shared totals or member defaults. */
  scope?: "GROUP" | "GROUP_MEMBER_DEFAULT";
  /** The keys, users, or groups whose budgets change together. */
  target: GatewayBudgetTarget;
  count: number;
  /** Shown when only one key, user, or group changes. */
  name?: string;
  /** Prefills the form; null when the first of them has no budget yet. */
  spendLimit: GatewaySpendLimit | null;
  /** How many of them already have a budget that saving replaces; null when unknown. */
  existingBudgetCount: number | null;
  onAfterSave?: () => void;
};

type GatewayEditBudgetDialogControllerProps = {
  organizationId: string;
  subject: "key" | "user" | "group";
  children: (control: {
    openDialog: (budgets: GatewayEditedBudgets) => void;
  }) => ReactNode;
};

/** Updates or deletes key, user, or group budgets; the server checks who may. */
export function GatewayEditBudgetDialogController({
  organizationId,
  subject,
  children,
}: GatewayEditBudgetDialogControllerProps) {
  const { t } = useGatewayTranslation();
  const { canManageGateway, spendBudgetUnavailableReason } =
    useGatewaySettingsAccess(organizationId);
  const modelsHref = canManageGateway
    ? buildGatewayPagePath(organizationId, GATEWAY_PAGE_SLUGS.models)
    : undefined;
  const { setBudgets, mutation } = useSetGatewayBudgets(organizationId);
  const defaultBudget = useGatewayDefaultBudget(
    organizationId,
    subject === "key" ? "key" : "user",
  );
  const captureBudgetChange = useCaptureGatewayBudgetChange(organizationId);

  const save = async (
    budgets: GatewayEditedBudgets,
    spendLimit: GatewaySpendLimit | null,
    closeDialog: () => void,
  ) => {
    const saved = await setBudgets({
      tab: budgets.tab,
      scope: budgets.scope,
      subjects: budgets.target,
      spendLimit,
    });
    if (!saved) return;
    captureBudgetChange({
      surface: "budgets_page",
      scope: budgets.scope ?? GATEWAY_SPEND_TABS[budgets.tab].scope,
      subjectCount: budgets.count,
      spendLimit,
    });
    budgets.onAfterSave?.();
    closeDialog();
    mutation.reset();
  };

  return (
    <DialogController<GatewayEditedBudgets>
      onBeforeClose={() => !mutation.isPending}
      onDismiss={() => mutation.reset()}
      renderDialog={({ state, closeDialog }) => (
        <GatewayBudgetDialog
          title={getTitle(state, t)}
          description={<EditedBudgetsDescription budgets={state} t={t} />}
          warning={getReplaceWarning(state, t)}
          subject={getDialogSubject(state)}
          spendLimit={state.spendLimit}
          saveLabel={t("saveChanges", { defaultValue: "Save changes" })}
          removeLabel={getRemoveLabel(state, Boolean(defaultBudget), t)}
          unavailableReason={spendBudgetUnavailableReason}
          modelsHref={modelsHref}
          errorMessage={
            mutation.isError
              ? (mutation.error?.message ??
                t("tryAgain", { defaultValue: "Try again." }))
              : null
          }
          isSubmitting={mutation.isPending}
          onSubmit={(spendLimit) => save(state, spendLimit, closeDialog)}
          onRemove={() => save(state, null, closeDialog)}
        />
      )}
    >
      {({ openDialog }) => children({ openDialog })}
    </DialogController>
  );
}

function getDialogSubject(budgets: GatewayEditedBudgets) {
  if (budgets.scope === "GROUP_MEMBER_DEFAULT") return "groupMemberDefault";
  return GATEWAY_SPEND_TABS[budgets.tab].subject;
}

type Translate = TFunction<"ai-gateway">;

function EditedBudgetsDescription({
  budgets,
  t,
}: {
  budgets: GatewayEditedBudgets;
  t: Translate;
}) {
  const { subject } = GATEWAY_SPEND_TABS[budgets.tab];
  const subjectLabel = t(`budgetSubjectLabel.${subject}`, {
    defaultValue: subject,
  });
  const isBulk = budgets.count > 1;
  const applies = isBulk
    ? t("budgetAppliesEach", { defaultValue: "Each budget applies" })
    : t("budgetApplies", { defaultValue: "Applies" });
  const name = (
    <span className="text-foreground font-bold">
      {isBulk
        ? t(`budgetSubject.${subject}.plural`, {
            defaultValue: "{{count}} {{subject}}s",
            count: budgets.count,
            subject: subjectLabel,
          })
        : budgets.name}
    </span>
  );
  if (budgets.scope === "GROUP_MEMBER_DEFAULT") {
    return (
      <>
        {t("editGroupMemberDefaultPrefix", {
          defaultValue: "{{applies}} to every member of ",
          applies,
        })}
        {name}
        {t("editGroupMemberDefaultSuffix", {
          defaultValue:
            " who does not have a custom user budget. Each member's spend is tracked separately.",
        })}
      </>
    );
  }
  if (subject === "group") {
    return (
      <>
        {isBulk
          ? t("editGroupBudgetCapsEach", {
              defaultValue: "Each budget caps",
            })
          : t("editGroupBudgetCaps", { defaultValue: "Caps" })}{" "}
        {t("editGroupBudgetCombinedPrefix", {
          defaultValue: "combined gateway spend across all members of ",
        })}
        {name}.
      </>
    );
  }
  if (subject === "user") {
    return (
      <>
        {t("editUserBudgetPrefix", {
          defaultValue: "{{applies}} to every gateway key of ",
          applies,
        })}
        {name}
        {t("editUserBudgetSuffix", {
          defaultValue: ", in addition to each key's own budget.",
        })}
      </>
    );
  }
  return (
    <>
      {t("editKeyBudgetPrefix", {
        defaultValue: "{{applies}} to requests with ",
        applies,
      })}
      {name}.
    </>
  );
}

function getTitle(budgets: GatewayEditedBudgets, t: Translate) {
  if (budgets.scope === "GROUP_MEMBER_DEFAULT") {
    return budgets.count > 1
      ? t("editMemberDefaultBudgets", {
          defaultValue: "Edit {{count}} member default budgets",
          count: budgets.count,
        })
      : t("editMemberDefaultBudget", {
          defaultValue: "Edit member default budget",
        });
  }
  const { subject } = GATEWAY_SPEND_TABS[budgets.tab];
  const subjectLabel = t(`budgetSubjectLabel.${subject}`, {
    defaultValue: subject,
  });
  return budgets.count > 1
    ? t("editSubjectBudgets", {
        defaultValue: "Edit {{count}} {{subject}} budgets",
        count: budgets.count,
        subject: subjectLabel,
      })
    : t("editSubjectBudget", {
        defaultValue: "Edit {{subject}} budget",
        subject: subjectLabel,
      });
}

function getReplaceWarning(budgets: GatewayEditedBudgets, t: Translate) {
  const { tab, count, existingBudgetCount } = budgets;
  const { subject } = GATEWAY_SPEND_TABS[tab];
  const subjectLabel = t(`budgetSubjectLabel.${subject}`, {
    defaultValue: subject,
  });
  if (count === 1) return undefined;
  if (existingBudgetCount === null) {
    return t("replaceWarningSelected", {
      defaultValue:
        "Selected {{subject}}s that already have a budget get this one instead.",
      subject: subjectLabel,
    });
  }
  if (existingBudgetCount === 0) return undefined;
  if (existingBudgetCount === count) {
    return t("replaceWarningAll", {
      defaultValue:
        "All selected {{subject}}s already have a budget. Saving replaces them with this one.",
      subject: subjectLabel,
    });
  }
  return t("replaceWarningSome", {
    defaultValue:
      "{{existingCount}} of the selected {{subject}}s already have a budget. Saving replaces them with this one.",
    existingCount: existingBudgetCount,
    subject: subjectLabel,
  });
}

/** Removing a budget falls back to the default when one applies (keys, users, and group member defaults). */
function getRemoveLabel(
  budgets: GatewayEditedBudgets,
  hasDefault: boolean,
  t: Translate,
) {
  const isBulk = budgets.count > 1;
  if (!isBulk && budgets.existingBudgetCount === 0) return undefined;
  const fallsBackToDefault =
    hasDefault &&
    (budgets.tab !== "groups" || budgets.scope === "GROUP_MEMBER_DEFAULT");
  if (fallsBackToDefault) {
    return isBulk
      ? t("useDefaultBudgets", { defaultValue: "Use default budgets" })
      : t("useDefaultBudget", { defaultValue: "Use default budget" });
  }
  return isBulk
    ? t("removeBudgets", { defaultValue: "Remove budgets" })
    : t("removeBudget", { defaultValue: "Remove budget" });
}
