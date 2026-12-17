import type { TFunction } from "i18next";
import { beforeAll, describe, expect, it } from "vitest";

import { getBrowserI18nInstance } from "@/src/i18n/client";
import { planChangeDue } from "./planChangeDue";

let t!: TFunction<"settings">;

beforeAll(async () => {
  // Assertions pin the English catalog; the browser singleton otherwise
  // follows the machine's navigator languages.
  await getBrowserI18nInstance().changeLanguage("en");
  t = getBrowserI18nInstance().getFixedT(null, "settings");
});

const period = { pending: null, periodEnd: "Dec 26", isLegacy: false } as const;

describe("planChangeDue", () => {
  it("charges the base fee at checkout for a free organization", () => {
    expect(
      planChangeDue(
        "checkout",
        "cloud:hobby",
        "cloud:enterprise",
        {
          pending: null,
          periodEnd: null,
          isLegacy: false,
        },
        t,
      ),
    ).toEqual([
      { label: "Due today", value: "$2,499, at checkout" },
      { label: "Then", value: "$2,499 / month plus usage" },
    ]);
  });

  it("caps an upgrade's charge at the price difference", () => {
    expect(
      planChangeDue("upgrade", "cloud:pro", "cloud:team", period, t),
    ).toEqual([
      { label: "Due today", value: "$300 or less, for the days left" },
      { label: "From Dec 26", value: "$499 / month plus usage" },
    ]);
  });

  it("charges nothing today for a downgrade", () => {
    expect(
      planChangeDue("downgrade", "cloud:pro", "cloud:core", period, t),
    ).toEqual([
      { label: "Due today", value: "Nothing" },
      { label: "From Dec 26", value: "$29 / month plus usage" },
    ]);
  });

  it("shows the current price and renewal on the current plan", () => {
    expect(planChangeDue("none", "cloud:pro", "cloud:pro", period, t)).toEqual([
      { label: "Price", value: "$199 / month plus usage" },
      { label: "Renews", value: "Dec 26" },
    ]);
    expect(
      planChangeDue(
        "none",
        "cloud:hobby",
        "cloud:hobby",
        {
          pending: null,
          periodEnd: null,
          isLegacy: false,
        },
        t,
      ),
    ).toEqual([{ label: "Price", value: "Free" }]);
  });

  it("shows what a scheduled cancellation leads to", () => {
    expect(
      planChangeDue(
        "reactivate",
        "cloud:pro",
        "cloud:pro",
        {
          pending: { kind: "cancel" },
          periodEnd: "Dec 26",
          isLegacy: false,
        },
        t,
      ),
    ).toEqual([
      { label: "Until Dec 26", value: "$199 / month plus usage" },
      { label: "Scheduled from Dec 26", value: "Hobby, Free" },
    ]);
  });

  it("quotes a change blocked by a missing card as it goes through once one is added", () => {
    expect(
      planChangeDue(
        "payment-method-required",
        "cloud:pro",
        "cloud:core",
        period,
        t,
      ),
    ).toEqual([
      { label: "Due today", value: "Nothing" },
      { label: "From Dec 26", value: "$29 / month plus usage" },
    ]);
    expect(
      planChangeDue(
        "payment-method-required",
        "cloud:pro",
        "cloud:team",
        {
          ...period,
          isLegacy: true,
        },
        t,
      ),
    ).toEqual([
      { label: "Due today", value: "A new invoice, starting a fresh period" },
      { label: "Then", value: "$499 / month plus usage" },
    ]);
  });
});
