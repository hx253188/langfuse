import { useTranslation } from "react-i18next";
import type { TFunction } from "i18next";

import { Banner } from "@/src/components/design-system/Banner/Banner";
import { getSeatState } from "@/src/features/rbac/fns/getSeatState";

export type InviteSeatLimit = {
  /** Members plus pending invitations: each holds a seat. */
  used: number;
  max: number;
  /** The plan's display name, e.g. "Hobby". */
  planName: string;
  /** The cheapest plan without a member limit, e.g. "Core". */
  upgradePlanName: string | undefined;
  /** Settings › Billing; set only for viewers who can upgrade. */
  billingHref: string | undefined;
};

type Tone = "neutral" | "warning" | "error";

type SeatLineCopy = {
  tone: Tone;
  text: string;
  /** For viewers who can upgrade: the link, and any words before it. */
  upgrade: { prompt?: string; link: string };
  /** For everyone else, in place of the link. */
  note?: string;
};

const countOpenSeats = (count: number, t: TFunction<"settings">) =>
  count === 1
    ? t("rbacOneOpenSeat", { defaultValue: "1 open seat" })
    : t("rbacOpenSeats", { defaultValue: "{{count}} open seats", count });

function getSeatLineCopy(
  seatLimit: InviteSeatLimit,
  chipCount: number,
  t: TFunction<"settings">,
): SeatLineCopy {
  const { used, max, planName, upgradePlanName } = seatLimit;
  const openSeats = Math.max(0, max - used);
  // The same thresholds as the invite events' seatState, so copy and analytics agree.
  const seatState = getSeatState(seatLimit, chipCount);
  if (seatState === "full") {
    return {
      tone: "error",
      text: t("rbacSeatsTaken", {
        defaultValue: "Your {{plan}} {{count}} {{noun}} taken.",
        plan: planName,
        count: max,
        noun:
          max === 1
            ? t("rbacSeat", { defaultValue: "seat" })
            : t("rbacSeats", { defaultValue: "seats" }),
      }),
      upgrade: {
        link: upgradePlanName
          ? t("rbacUpgradeToPlan", {
              defaultValue: "Upgrade to {{plan}} for unlimited seats ↗",
              plan: upgradePlanName,
            })
          : t("rbacUpgradeUnlimited", {
              defaultValue: "Upgrade for unlimited seats ↗",
            }),
      },
      note: upgradePlanName
        ? t("rbacAskOwnerUpgradePlan", {
            defaultValue: "Ask an owner to upgrade to {{plan}}.",
            plan: upgradePlanName,
          })
        : t("rbacAskOwnerUpgrade", {
            defaultValue: "Ask an owner to upgrade.",
          }),
    };
  }
  if (chipCount === 0) {
    return {
      tone: "neutral",
      text: t("rbacYouHaveSeatsOnPlan", {
        defaultValue: "You have {{seats}} on {{plan}}.",
        seats: countOpenSeats(openSeats, t),
        plan: planName,
      }),
      upgrade: {
        prompt: t("rbacNeedMore", { defaultValue: "Need more?" }),
        link: t("rbacUpgradeUnlimited", {
          defaultValue: "Upgrade for unlimited seats ↗",
        }),
      },
      note: t("rbacOwnerCanUpgrade", {
        defaultValue: "An owner can upgrade for unlimited seats.",
      }),
    };
  }
  if (seatState === "over") {
    return {
      tone: "error",
      text: t("rbacOverSeats", {
        defaultValue:
          "You have {{seats}}, so {{count}} of these won’t be sent.",
        seats: countOpenSeats(openSeats, t),
        count: chipCount - openSeats,
      }),
      upgrade: {
        link: t("rbacUpgradeUnlimited", {
          defaultValue: "Upgrade for unlimited seats ↗",
        }),
      },
      note: t("rbacAskOwnerUpgrade", {
        defaultValue: "Ask an owner to upgrade.",
      }),
    };
  }
  if (seatState === "last") {
    return {
      tone: "warning",
      text:
        openSeats === 1
          ? t("rbacLastSeat", { defaultValue: "This uses your last seat." })
          : t("rbacLastSeats", {
              defaultValue: "These use your last {{count}} seats.",
              count: openSeats,
            }),
      upgrade: {
        prompt: t("rbacWantMore", { defaultValue: "Want more?" }),
        link: t("rbacUpgradeUnlimited", {
          defaultValue: "Upgrade for unlimited seats ↗",
        }),
      },
      note: t("rbacOwnerCanUpgrade", {
        defaultValue: "An owner can upgrade for unlimited seats.",
      }),
    };
  }
  return {
    tone: "neutral",
    text: t("rbacUsesSeats", {
      defaultValue: "Uses {{count}} of {{open}} open seats.",
      count: chipCount,
      open: openSeats,
    }),
    upgrade: {
      link: t("rbacUpgradeUnlimited", {
        defaultValue: "Upgrade for unlimited seats ↗",
      }),
    },
  };
}

/**
 * How the addresses fit a limited plan's open seats. Viewers who can upgrade
 * get a link to billing in a new tab; everyone else is told who can.
 */
export function InviteSeatLine({
  seatLimit,
  chipCount,
  onBeforeOpenBilling,
}: {
  seatLimit: InviteSeatLimit;
  chipCount: number;
  /** Called on the link's click, before the new tab opens. */
  onBeforeOpenBilling: () => void;
}) {
  const { t } = useTranslation("settings");
  const { tone, text, upgrade, note } = getSeatLineCopy(
    seatLimit,
    chipCount,
    t,
  );
  const { billingHref } = seatLimit;

  return (
    <Banner
      variant={tone}
      actions={
        billingHref
          ? [
              {
                text: upgrade.link,
                // A new tab, so the chips are still here when the owner comes back.
                onClick: () => {
                  onBeforeOpenBilling();
                  window.open(billingHref, "_blank", "noopener");
                },
              },
            ]
          : undefined
      }
    >
      {billingHref
        ? [text, upgrade.prompt].filter(Boolean).join(" ")
        : [text, note].filter(Boolean).join(" ")}
    </Banner>
  );
}
