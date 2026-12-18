import { useSession } from "next-auth/react";
import { useTranslation } from "react-i18next";

/** Why traces and sessions in this project cannot be shared, or null when they can. */
export function usePublicSharingDisabledReason(
  projectId: string,
): string | null {
  const { t } = useTranslation("settings");
  const { data: session } = useSession();
  if (session?.environment.publicSharingDisabledByInstance) {
    return t("publicSharing.disabledInstance", {
      defaultValue:
        "Public sharing is disabled on this instance by your administrator.",
    });
  }
  const organization = session?.user?.organizations.find((org) =>
    org.projects.some((project) => project.id === projectId),
  );
  if (organization?.publicSharingDisabled) {
    return t("publicSharing.disabledOrg", {
      defaultValue: "Public sharing is disabled for this organization.",
    });
  }
  return null;
}
