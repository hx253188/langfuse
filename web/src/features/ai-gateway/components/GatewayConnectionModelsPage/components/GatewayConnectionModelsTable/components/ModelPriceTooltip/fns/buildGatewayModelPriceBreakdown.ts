import type { TFunction } from "i18next";

import { formatGatewayPricePerMillion } from "@/src/features/ai-gateway/components/GatewayConnectionModelsPage/components/GatewayConnectionModelsTable/components/ModelPriceTooltip/fns/formatGatewayPricePerMillion";

type PriceGroupLabelKey =
  | "priceGroupAudioCacheRead"
  | "priceGroupAudioInput"
  | "priceGroupAudioOutput"
  | "priceGroupCacheRead"
  | "priceGroupCacheWrite"
  | "priceGroupCacheWrite1h"
  | "priceGroupCacheWrite5m"
  | "priceGroupImageInput"
  | "priceGroupInput"
  | "priceGroupOutput"
  | "priceGroupReasoning"
  | "priceGroupTotal";

type PriceGroup = {
  labelKey: PriceGroupLabelKey;
  keys: readonly string[];
};

const PRICE_GROUPS: readonly PriceGroup[] = [
  {
    labelKey: "priceGroupInput",
    keys: [
      "input",
      "input_tokens",
      "input_text",
      "input_text_tokens",
      "input_modality_1",
      "prompt_token_count",
      "promptTokenCount",
    ],
  },
  {
    labelKey: "priceGroupOutput",
    keys: [
      "output",
      "output_tokens",
      "output_text",
      "output_text_tokens",
      "output_modality_1",
      "candidates_token_count",
      "candidatesTokenCount",
    ],
  },
  {
    labelKey: "priceGroupCacheRead",
    keys: [
      "input_cache_read",
      "input_cached_tokens",
      "input_cached_text_tokens",
      "cache_read_input_tokens",
      "cached_content_token_count",
    ],
  },
  {
    labelKey: "priceGroupCacheWrite",
    keys: [
      "input_cache_creation",
      "cache_creation_input_tokens",
      "cache_write_tokens",
      "input_cache_write_tokens",
    ],
  },
  {
    labelKey: "priceGroupCacheWrite5m",
    keys: ["input_cache_creation_5m"],
  },
  {
    labelKey: "priceGroupCacheWrite1h",
    keys: ["input_cache_creation_1h"],
  },
  {
    labelKey: "priceGroupReasoning",
    keys: [
      "output_reasoning",
      "output_reasoning_tokens",
      "reasoning_tokens",
      "thoughts_token_count",
      "thoughtsTokenCount",
    ],
  },
  {
    labelKey: "priceGroupAudioInput",
    keys: ["input_audio", "input_audio_tokens"],
  },
  {
    labelKey: "priceGroupAudioCacheRead",
    keys: ["input_cached_audio_tokens"],
  },
  {
    labelKey: "priceGroupAudioOutput",
    keys: ["output_audio", "output_audio_tokens"],
  },
  {
    labelKey: "priceGroupImageInput",
    keys: ["input_image"],
  },
  {
    labelKey: "priceGroupTotal",
    keys: ["total"],
  },
];

export type GatewayModelPriceBreakdownRow = {
  key: string;
  label: string;
  formattedPrice: string;
};

/**
 * Turns a model's default-tier usage prices into human-readable rows per 1M
 * units, deduplicating provider alias keys that carry the same price. Keys
 * that do not map to a labeled group keep their raw provider key as label.
 */
export function buildGatewayModelPriceBreakdown({
  prices,
  t,
}: {
  prices: Record<string, number>;
  t: TFunction<"ai-gateway">;
}): GatewayModelPriceBreakdownRow[] {
  const rows: GatewayModelPriceBreakdownRow[] = [];
  const consumedKeys = new Set<string>();

  for (const group of PRICE_GROUPS) {
    let groupPrice: number | undefined;
    for (const key of group.keys) {
      if (!Object.hasOwn(prices, key)) continue;
      const price = prices[key];
      if (price === undefined) continue;
      if (groupPrice === undefined) {
        groupPrice = price;
        rows.push({
          key: group.labelKey,
          label: t(group.labelKey),
          formattedPrice: formatGatewayPricePerMillion(price),
        });
        consumedKeys.add(key);
      } else if (price === groupPrice) {
        consumedKeys.add(key);
      }
    }
  }

  const remainingKeys = Object.keys(prices)
    .filter((key) => !consumedKeys.has(key))
    .toSorted();

  for (const key of remainingKeys) {
    const price = prices[key];
    if (price === undefined) continue;
    rows.push({
      key,
      label: key,
      formattedPrice: formatGatewayPricePerMillion(price),
    });
  }

  return rows;
}
