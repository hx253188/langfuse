import { beforeAll, describe, expect, it } from "vitest";

import { getBrowserI18nInstance } from "@/src/i18n/client";

import { formatGatewayModelPrice } from "./formatGatewayModelPrice";

describe("formatGatewayModelPrice", () => {
  beforeAll(async () => {
    // Assertions pin the English catalog; the browser singleton otherwise
    // follows the machine's navigator languages.
    await getBrowserI18nInstance().changeLanguage("en");
  });

  it("formats input and output prices per 1M tokens", () => {
    const t = getBrowserI18nInstance().getFixedT(null, "ai-gateway");
    expect(
      formatGatewayModelPrice({
        prices: { input: 0.000002, output: 0.000008 },
        t,
      }),
    ).toBe("$2.00 / $8.00");
    expect(
      formatGatewayModelPrice({
        prices: { input: 0.000000075, output: 0.0000003 },
        t,
      }),
    ).toBe("$0.075 / $0.30");
    expect(
      formatGatewayModelPrice({ prices: { input: 0, output: 0 }, t }),
    ).toBe("$0.00 / $0.00");
  });

  it("handles provider-specific token keys, partial prices, total-only, and custom units", () => {
    const t = getBrowserI18nInstance().getFixedT(null, "ai-gateway");
    expect(
      formatGatewayModelPrice({
        prices: { input_tokens: 0.000003, output_tokens: 0.000015 },
        t,
      }),
    ).toBe("$3.00 / $15.00");
    expect(formatGatewayModelPrice({ prices: { input: 0.00000125 }, t })).toBe(
      "$1.25 / —",
    );
    expect(formatGatewayModelPrice({ prices: { total: 0.00000002 }, t })).toBe(
      "$0.02 total",
    );
    expect(formatGatewayModelPrice({ prices: { input_image: 0.04 }, t })).toBe(
      "Custom",
    );
  });
});
