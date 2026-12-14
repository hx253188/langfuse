import Header from "@/src/components/layouts/header";
import { ConfirmationDialogController } from "@/src/components/design-system/ConfirmationDialogController/ConfirmationDialogController";
import { SwitchInput } from "@/src/components/design-system/SwitchInput/SwitchInput";
import { usePublicSharingSetting } from "@/src/ee/features/public-sharing/hooks/usePublicSharingSetting";
import { useTranslation } from "react-i18next";

export function PublicSharingSettings(props: { orgId: string }) {
  const { t } = useTranslation("settings");
  const setting = usePublicSharingSetting(props.orgId);

  return (
    <div>
      <Header title={t("Public sharing", { defaultValue: "Public sharing" })} />
      <ConfirmationDialogController
        title={t("publicSharingAllowTitle", {
          defaultValue: "Allow public sharing?",
        })}
        text={t("publicSharingAllowText", {
          defaultValue:
            "Every trace and session that was shared before becomes viewable by anyone with its link again. This includes traces marked public by an SDK while sharing was off.",
        })}
        confirmLabel={t("publicSharingAllowConfirm", {
          defaultValue: "Allow public sharing",
        })}
        variant="default"
        onConfirm={() => setting.setDisabled(false)}
      >
        {({ openDialog }) => (
          <SwitchInput
            id="public-sharing-allowed"
            description={setting.description}
            checked={setting.sharingAllowed}
            disabled={setting.locked}
            onCheckedChange={(allowed) => {
              if (allowed) {
                openDialog();
              } else {
                setting.setDisabled(true).catch(() => undefined);
              }
            }}
          />
        )}
      </ConfirmationDialogController>
    </div>
  );
}
