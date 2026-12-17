// Langfuse Cloud only. Reached via the link sent with a coupon code;
// intentionally not linked from the navigation.

import { useRouter } from "next/router";
import { useSession } from "next-auth/react";
import { useTranslation } from "react-i18next";

import { Banner } from "@/src/components/design-system/Banner/Banner";
import { Spinner } from "@/src/components/design-system/Spinner/Spinner";
import ContainerPage from "@/src/components/layouts/ContainerPage";
import { useQueryOrganization } from "@/src/features/organizations/hooks";
import { useHasOrganizationAccess } from "@/src/features/rbac/utils/checkOrganizationAccess";

import { useIsCloudBillingAvailable } from "../utils/isCloudBilling";
import { planDialogHref } from "../utils/planDialogLink";
import { CouponRedemptionForm } from "./CouponRedemptionForm";
import { useBillingProvider } from "./useBillingProvider";

export function CouponRedemptionPage() {
  const { t } = useTranslation("settings");
  const organization = useQueryOrganization();
  const billingPath = organization
    ? `/organization/${organization.id}/settings/billing`
    : null;

  return (
    <ContainerPage
      headerProps={{
        title: t("couponPage.title", { defaultValue: "Redeem coupon" }),
        ...(billingPath && {
          breadcrumb: [
            {
              name: t("couponPage.breadcrumbBilling", {
                defaultValue: "Billing",
              }),
              href: billingPath,
            },
          ],
        }),
      }}
    >
      <CouponRedemptionContent />
    </ContainerPage>
  );
}

function CouponRedemptionContent() {
  const { t } = useTranslation("settings");
  const router = useRouter();
  const session = useSession();
  const organization = useQueryOrganization();
  const isCloudBillingAvailable = useIsCloudBillingAvailable();
  const hasAccess = useHasOrganizationAccess({
    organizationId: organization?.id,
    scope: "langfuseCloudBilling:CRUD",
  });
  // Checkout routes by the server-resolved provider, so this page does too.
  const billingProvider = useBillingProvider({
    orgId: organization?.id,
    enabled: isCloudBillingAvailable && hasAccess,
  });

  // The organization id comes from the query, which is empty until hydration.
  if (session.status === "loading" || !router.isReady) {
    return <PageSpinner />;
  }

  if (!organization) {
    return (
      <Banner
        title={t("couponPage.orgNotFoundTitle", {
          defaultValue: "Organization not found",
        })}
      >
        {t("couponPage.orgNotFoundBody", {
          defaultValue: "You are not a member of this organization.",
        })}
      </Banner>
    );
  }

  if (!isCloudBillingAvailable) {
    return (
      <Banner
        title={t("couponPage.notAvailableTitle", {
          defaultValue: "Not available",
        })}
      >
        {t("couponPage.notAvailableBody", {
          defaultValue: "Coupons can only be redeemed on Langfuse Cloud.",
        })}
      </Banner>
    );
  }

  if (!hasAccess) {
    return (
      <Banner title={t("accessDenied", { defaultValue: "Access denied" })}>
        {t("couponPage.accessDeniedBody", {
          defaultValue:
            "Only organization owners can redeem coupons. Ask an owner of this organization to open this page.",
        })}
      </Banner>
    );
  }

  if (billingProvider.isPending) {
    return <PageSpinner />;
  }

  const billingPath = `/organization/${organization.id}/settings/billing`;
  const clickhouse = organization.cloudConfig?.clickhouse;
  const submitterEmail = session.data?.user?.email;
  const isStripeBilled =
    (billingProvider.data ??
      (clickhouse?.organizationId ? "clickhouse" : "stripe")) === "stripe";

  if (isStripeBilled) {
    return (
      <Banner
        variant="info"
        title={t("couponPage.applyAtCheckoutTitle", {
          defaultValue: "Apply your coupon at checkout",
        })}
        actions={[
          {
            text: t("couponPage.openBillingSettings", {
              defaultValue: "Open billing settings",
            }),
            href: billingPath,
          },
        ]}
      >
        {t("couponPage.stripeBody", {
          defaultValue:
            "This organization is billed through Stripe. Enter the code when you check out, or add it in the billing portal if you already have a subscription. Both are in the billing settings.",
        })}
      </Banner>
    );
  }

  if (!clickhouse?.organizationId || !clickhouse.attachedPlanId) {
    return (
      <Banner
        variant="info"
        title={t("couponPage.upgradeFirstTitle", {
          defaultValue: "Upgrade to a paid plan first",
        })}
        actions={[
          {
            text: t("couponPage.openBillingSettings", {
              defaultValue: "Open billing settings",
            }),
            href: planDialogHref(organization.id, "coupon"),
          },
        ]}
      >
        {t("couponPage.upgradeFirstBody", {
          defaultValue:
            "Credits are applied to a paid subscription. Choose a plan in the billing settings, then come back to this page to redeem your coupon.",
        })}
      </Banner>
    );
  }

  if (!submitterEmail) {
    return (
      <Banner
        title={t("couponPage.emailRequiredTitle", {
          defaultValue: "Email address required",
        })}
      >
        {t("couponPage.emailRequiredBody", {
          defaultValue:
            "Your account needs an email address to redeem a coupon.",
        })}
      </Banner>
    );
  }

  // The credit-request form needs both name parts; the account has one name.
  const [firstName = "", ...lastNameParts] = (session.data?.user?.name ?? "")
    .trim()
    .split(/\s+/);

  return (
    <CouponRedemptionForm
      key={organization.id}
      orgId={organization.id}
      orgName={organization.name}
      clickhouseOrganizationId={clickhouse.organizationId}
      submitterEmail={submitterEmail}
      initialName={{ firstName, lastName: lastNameParts.join(" ") }}
    />
  );
}

function PageSpinner() {
  return (
    <div className="flex justify-center py-12">
      <Spinner variant="muted" size="lg" />
    </div>
  );
}
