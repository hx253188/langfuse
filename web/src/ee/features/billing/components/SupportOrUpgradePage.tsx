import { useTranslation } from "react-i18next";
import { Banner } from "@/src/components/design-system/Banner/Banner";

export const SupportOrUpgradePage = () => {
  const { t } = useTranslation("settings");
  return (
    <div className="flex h-full w-full items-center justify-center p-6">
      <div className="w-full max-w-md">
        <Banner
          title={t("supportOrUpgrade.accessRestrictedTitle", {
            defaultValue: "Access restricted",
          })}
        >
          <p className="mb-2">
            {t("supportOrUpgrade.permissionsBody", {
              defaultValue: "This feature requires additional permissions",
            })}
          </p>
          <p>
            {t("supportOrUpgrade.contactBody", {
              defaultValue:
                "Contact your system/project administrator for access or upgrade your plan. Need help? Reach out to support.",
            })}
          </p>
        </Banner>
      </div>
    </div>
  );
};
