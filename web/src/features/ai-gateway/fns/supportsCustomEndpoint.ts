import type {
  GatewayCustomEndpointProvider,
  GatewayProvider,
} from "@/src/features/ai-gateway/types/gatewayProvider";
import { isGatewayApiFamily } from "@/src/features/ai-gateway/fns/isGatewayApiFamily";

/**
 * OpenAI and Anthropic connections may point at a compatible proxy, and
 * OpenRouter and TeamoRouter connections at another of their endpoints.
 */
export function supportsCustomEndpoint(
  provider: GatewayProvider,
): provider is GatewayCustomEndpointProvider {
  return (
    isGatewayApiFamily(provider) ||
    provider === "OPENROUTER" ||
    provider === "TEAMOROUTER"
  );
}
