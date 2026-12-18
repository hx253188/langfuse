import { env } from "../../env";
import {
  enforcePositiveAllowlist,
  type OutboundUrlValidationWhitelist,
  validateOutboundUrlHost,
} from "../outbound-url/validation";
import { assertLlmBaseUrlHttps, parseLlmBaseUrl } from "./llmBaseUrlRules";

export type LlmBaseUrlValidationWhitelist = OutboundUrlValidationWhitelist;

const EMPTY_LLM_BASE_URL_WHITELIST: LlmBaseUrlValidationWhitelist = {
  hosts: [],
  ips: [],
  ip_ranges: [],
  allowedHosts: [],
};

export function llmBaseUrlWhitelistFromEnv(): LlmBaseUrlValidationWhitelist {
  // On Langfuse Cloud the tenant-facing whitelist is intentionally empty:
  // egress protection runs at the infrastructure layer instead. Self-hosted
  // deployments behind proxies with fake-IP DNS keep operator-managed
  // allowed hosts (`LANGFUSE_LLM_CONNECTION_ALLOWED_HOSTS`) effective so
  // proxied resolution of public providers still passes validation.
  if (
    env.NEXT_PUBLIC_LANGFUSE_CLOUD_REGION &&
    (env.LANGFUSE_LLM_CONNECTION_ALLOWED_HOSTS ?? []).length === 0
  ) {
    return EMPTY_LLM_BASE_URL_WHITELIST;
  }

  return {
    hosts: env.LANGFUSE_LLM_CONNECTION_WHITELISTED_HOST || [],
    ips: env.LANGFUSE_LLM_CONNECTION_WHITELISTED_IPS || [],
    ip_ranges: env.LANGFUSE_LLM_CONNECTION_WHITELISTED_IP_SEGMENTS || [],
    allowedHosts: env.LANGFUSE_LLM_CONNECTION_ALLOWED_HOSTS,
  };
}

/**
 * Applies the LLM host allowlist to provider hosts that skip the
 * private-address checks, such as official origins and Bedrock regional hosts
 * reached through VPC endpoints. Custom base URLs get the same check inside
 * validateLlmConnectionBaseURL.
 */
export function assertLlmProviderHostAllowed(hostname: string): void {
  enforcePositiveAllowlist(hostname, llmBaseUrlWhitelistFromEnv());
}

export async function validateLlmConnectionBaseURL(
  urlString: string,
  whitelist: LlmBaseUrlValidationWhitelist = llmBaseUrlWhitelistFromEnv(),
): Promise<void> {
  // Self-hosted forks run behind proxies whose DNS (e.g. fake-IP modes)
  // resolves public providers into RFC1918/benchmark ranges. Operator-managed
  // allowed hosts (`LANGFUSE_LLM_CONNECTION_ALLOWED_HOSTS`) are the documented
  // escape hatch, so they stay effective here; on Langfuse Cloud the operator
  // is us and the whitelist is intentionally empty for tenant safety.
  const operatorAllowedHosts = whitelist.allowedHosts ?? [];
  const effectiveWhitelist =
    env.NEXT_PUBLIC_LANGFUSE_CLOUD_REGION && operatorAllowedHosts.length === 0
      ? EMPTY_LLM_BASE_URL_WHITELIST
      : whitelist;

  const url = parseLlmBaseUrl(urlString);

  await validateOutboundUrlHost({
    url,
    whitelist: effectiveWhitelist,
    logContext: "LLM base URL",
    // Existing LLM validation accepts public IP literals after CIDR checks so
    // custom gateways are not forced through DNS at write time.
    shouldSkipDnsCheckForLiteralIps: true,
  });

  assertLlmBaseUrlHttps(url, Boolean(env.NEXT_PUBLIC_LANGFUSE_CLOUD_REGION));
}
