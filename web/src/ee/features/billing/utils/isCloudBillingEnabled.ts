import { env } from "@/src/env.mjs";

/**
 * Server-side check to determine if cloud billing is enabled.
 * Cloud billing requires NEXT_PUBLIC_LANGFUSE_CLOUD_REGION to be set.
 *
 * Use this in server-side code (tRPC routers, API routes).
 * For client-side components, use the hook useIsCloudBillingAvailable.
 *
 * @returns true if cloud billing should be active
 */
export function isCloudBillingEnabled(): boolean {
  // Self-hosted deployments may simulate a cloud region without Stripe; without
  // a configured key every billing service call would throw, so the billing
  // surface stays disabled instead.
  return (
    Boolean(env.NEXT_PUBLIC_LANGFUSE_CLOUD_REGION) &&
    Boolean(env.STRIPE_SECRET_KEY)
  );
}
