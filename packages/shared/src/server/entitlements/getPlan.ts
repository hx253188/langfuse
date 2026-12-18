import { env } from "../../env";
import { type CloudConfigSchema } from "../../interfaces/cloudConfigSchema";
import { isEnterpriseTrialActive } from "../../features/entitlements/enterpriseTrial";
import {
  chbPlanCodeToPlan,
  cloudConfigPlans,
  type Plan,
} from "../../features/entitlements/plans";
import { mapStripeProductIdToPlan } from "../../features/entitlements/stripeProducts";

/**
 * Get the plan of the organization based on the cloud configuration. Used to add this plan to the organization object in JWT via NextAuth.
 */
export function getOrganizationPlanServerSide(
  cloudConfig?: CloudConfigSchema,
): Plan {
  if (env.NEXT_PUBLIC_LANGFUSE_CLOUD_REGION) {
    if (cloudConfig) {
      // manual plan override
      if (cloudConfig.plan) {
        switch (cloudConfig.plan) {
          case "Hobby":
            return "cloud:hobby";
          case "Core":
            return "cloud:core";
          case "Pro":
            return "cloud:pro";
          case "Team":
            return "cloud:team";
          case "Enterprise":
            return "cloud:enterprise";
          default: {
            const exhaustiveCheck: never = cloudConfig.plan;
            throw new Error(`Unhandled plan case: ${exhaustiveCheck}`);
          }
        }
      }
      // ClickHouse Billing plan. Keyed on organizationId, not planCode, so a
      // CHB org can never fall through to stale Stripe state — the same
      // CHB-wins precedence getBillingProvider enforces. A missing plan code
      // (drifted, so dropped by cloudConfigSchema, or a checkout that has not
      // completed) fails open to the unpaid plan, never to a paid one; the
      // paid gate for usage thresholds reads attachedPlanId instead, so a
      // drifted code does not get a paying org ingestion-blocked.
      if (cloudConfig.clickhouse?.organizationId) {
        const { planCode } = cloudConfig.clickhouse;
        return planCode
          ? chbPlanCodeToPlan[planCode]
          : getUnpaidCloudPlan(cloudConfig);
      }

      // stripe plan via product id
      if (cloudConfig.stripe?.activeProductId) {
        const stripePlan = mapStripeProductIdToPlan(
          cloudConfig.stripe.activeProductId,
        );
        if (stripePlan) {
          return stripePlan;
        }
      }
    }
    return getUnpaidCloudPlan(cloudConfig);
  }

  const selfHostedPlan = getSelfHostedInstancePlanServerSide();
  if (selfHostedPlan) {
    return selfHostedPlan;
  }

  return "oss";
}

// Total mapping from the LANGFUSE_CLOUD_UNPAID_PLAN override to its plan, kept
// exhaustive like chbPlanCodeToPlan so a renamed tier is a compile error.
const unpaidPlanOverride = {
  Hobby: "cloud:hobby",
  Core: "cloud:core",
  Pro: "cloud:pro",
  Team: "cloud:team",
  Enterprise: "cloud:enterprise",
} as const satisfies Record<(typeof cloudConfigPlans)[number], Plan>;

/**
 * Plan of a cloud org without paid billing state. An active enterprise trial
 * ranks below every paid plan, so a completed checkout supersedes it, while a
 * checkout that never completes (CHB persists the CH organization id before
 * payment) leaves the trial in place.
 *
 * LANGFUSE_CLOUD_UNPAID_PLAN raises the fallback for every organization at
 * once — the escape hatch for dev/self-hosted deployments that simulate a
 * cloud region without billing; removing the variable restores cloud:hobby.
 */
function getUnpaidCloudPlan(cloudConfig?: CloudConfigSchema): Plan {
  const override = env.LANGFUSE_CLOUD_UNPAID_PLAN
    ? unpaidPlanOverride[env.LANGFUSE_CLOUD_UNPAID_PLAN]
    : undefined;
  return (
    override ??
    (isEnterpriseTrialActive(cloudConfig)
      ? "cloud:enterprise-trial"
      : "cloud:hobby")
  );
}

export function getSelfHostedInstancePlanServerSide(): Plan | null {
  const licenseKey = env.LANGFUSE_EE_LICENSE_KEY;
  if (!licenseKey) return null;
  if (licenseKey.startsWith("lf_gov_")) {
    return "self-hosted:gov";
  }
  if (licenseKey.startsWith("langfuse_ee_")) {
    return "self-hosted:enterprise";
  }
  if (licenseKey.startsWith("langfuse_pro_")) {
    return "self-hosted:pro";
  }
  return null;
}
