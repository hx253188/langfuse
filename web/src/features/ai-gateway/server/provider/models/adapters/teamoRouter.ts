import { z } from "zod/v4";

import { getGatewayProviderDefinition } from "@/src/features/ai-gateway/server/provider/registry";
import { requestJson, standardHttpError } from "./shared";
import type { ModelDiscoveryAdapter } from "../types";

const UNKNOWN_CREATED_AT = new Date(0).toISOString();
// Unix seconds. A missing or malformed value must not fail discovery.
const unixTimestampSchema = z
  .number()
  .int()
  .nonnegative()
  .max(253_402_300_799)
  .optional()
  .catch(undefined);

// TeamoRouter serves the OpenAI-compatible `GET /v1/models` catalog on its
// OpenAI-format origin.
const responseSchema = z.object({
  data: z.array(
    z.object({
      id: z.string(),
      created: unixTimestampSchema,
    }),
  ),
});

export const teamoRouterModelDiscoveryAdapter: ModelDiscoveryAdapter = {
  async fetchCatalog({ credential, baseURL, extraHeaders, fetcher }) {
    const definition = getGatewayProviderDefinition("TEAMOROUTER");
    const result = await requestJson({
      fetcher,
      url: new URL(`${baseURL ?? definition.baseUrl}${definition.modelsPath}`),
      headers: { ...extraHeaders, Authorization: `Bearer ${credential}` },
    });
    if (!result.success) return result;

    const error = standardHttpError(result.response);
    if (error) return { success: false, error };

    const parsed = responseSchema.safeParse(result.value);
    if (!parsed.success) return { success: false, error: "provider_error" };
    return {
      success: true,
      models: parsed.data.data.map((model) => ({
        id: model.id,
        provider: "TEAMOROUTER" as const,
        canonicalSlug: model.id,
        displayName: model.id,
        createdAt: toCreatedAt(model.created),
      })),
    };
  },
};

function toCreatedAt(createdSeconds: number | undefined) {
  return createdSeconds === undefined
    ? UNKNOWN_CREATED_AT
    : new Date(createdSeconds * 1000).toISOString();
}
