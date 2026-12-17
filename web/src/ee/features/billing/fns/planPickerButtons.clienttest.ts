import type { TFunction } from "i18next";
import { beforeAll, describe, expect, it } from "vitest";

import { getBrowserI18nInstance } from "@/src/i18n/client";
import { planPickerButtons } from "./planPickerButtons";

let t!: TFunction<"settings">;

beforeAll(async () => {
  await getBrowserI18nInstance().changeLanguage("en");
  t = getBrowserI18nInstance().getFixedT(null, "settings");
});

describe("planPickerButtons", () => {
  it("names the change and lets the close button keep the current plan", () => {
    expect(planPickerButtons("downgrade", "Pro", "Core", t)).toEqual({
      primary: { label: "Downgrade to Core", disabledReason: null },
      closeLabel: "Keep Pro",
    });
  });

  it("offers no change for the current plan or the plan already scheduled", () => {
    expect(planPickerButtons("none", "Pro", "Pro", t)).toEqual({
      primary: null,
      closeLabel: "Close",
    });
    expect(planPickerButtons("scheduled", "Pro", "Core", t).primary).toBeNull();
  });

  it("undoes a scheduled switch or cancellation with one Keep button", () => {
    expect(planPickerButtons("keep", "Team", "Team", t)).toEqual({
      primary: { label: "Keep Team", disabledReason: null },
      closeLabel: "Close",
    });
    expect(
      planPickerButtons("reactivate", "Pro", "Pro", t).primary?.label,
    ).toBe("Keep Pro");
  });

  it("disables the change and says why when the payment method is missing", () => {
    expect(
      planPickerButtons("payment-method-required", "Pro", "Team", t).primary
        ?.disabledReason,
    ).toMatch(/Payment method required/);
  });
});
