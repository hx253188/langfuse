import { Banner } from "@/src/components/design-system/Banner/Banner";
import Header from "@/src/components/layouts/header";
import { useHasEntitlement } from "@/src/features/entitlements/hooks";
import { useHasOrganizationAccess } from "@/src/features/rbac/utils/checkOrganizationAccess";
import { VerifiedDomainsSettings } from "@/src/ee/features/verified-domains/components/VerifiedDomainsSettings";
import { ConnectedSsoConfigsTable } from "./SsoConfigsTable/ConnectedSsoConfigsTable";
import { useTranslation } from "react-i18next";

export const SSOSettings = ({ orgId }: { orgId: string }) => {
  const { t } = useTranslation("settings");
  const hasEntitlement = useHasEntitlement("cloud-multi-tenant-sso");
  const hasAccess = useHasOrganizationAccess({
    organizationId: orgId,
    scope: "organization:update",
  });

  const heading = (
    <>
      <Header
        title={t("SSO Configuration", { defaultValue: "SSO Configuration" })}
      />
      <p className="text-muted-foreground mb-4 text-sm">
        {t("ssoDescription", {
          defaultValue:
            "Configure Single Sign-On per verified domain. Once active, every user signing in with that domain is redirected to your identity provider.",
        })}
      </p>
    </>
  );

  if (!hasEntitlement) {
    return (
      <div className="space-y-8">
        <VerifiedDomainsSettings orgId={orgId} />
        <div>
          {heading}
          <Banner title={t("notAvailable", { defaultValue: "Not available" })}>
            {t("ssoNotAvailableDescription", {
              defaultValue:
                "Enterprise SSO is not available on your plan. Please upgrade to access this feature.",
            })}
          </Banner>
        </div>
      </div>
    );
  }

  if (!hasAccess) {
    return (
      <div className="space-y-8">
        <VerifiedDomainsSettings orgId={orgId} />
        <div>
          {heading}
          <Banner title={t("accessDenied", { defaultValue: "Access denied" })}>
            {t("ssoAccessDeniedDescription", {
              defaultValue:
                "You do not have permission to configure SSO for this organization.",
            })}
          </Banner>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <VerifiedDomainsSettings orgId={orgId} />
      <div className="space-y-6">
        {heading}
        <ConnectedSsoConfigsTable orgId={orgId} />
      </div>
    </div>
  );
};
