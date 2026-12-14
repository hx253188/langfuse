import React from "react";
import { useTranslation } from "react-i18next";
import { SplashScreen } from "@/src/components/ui/SplashScreen";
import { ActionButton } from "@/src/components/ActionButton";

export function UsersOnboarding() {
  const { t } = useTranslation("sessions");
  return (
    <SplashScreen
      title={t("onboarding.usersTitle", {
        defaultValue: "You aren't tracking users yet",
      })}
      description={t("onboarding.usersDescription", {
        defaultValue:
          "Once you add a user ID to your traces, you can correlate costs, evaluations and other LLM Application metrics to better understand how they interact with your LLM applications.",
      })}
      videoSrc="https://static.langfuse.com/prod-assets/onboarding/users-overview-v2.mp4"
    >
      <div className="mt-8">
        <h3 className="mb-4 text-2xl font-bold">
          {t("onboarding.startTrackingUsers", {
            defaultValue: "Start tracking users",
          })}
        </h3>
        <p className="text-muted-foreground mb-4 text-sm">
          {t("onboarding.addUserIdPrefix", {
            defaultValue: "To start tracking users, you need to add a",
          })}{" "}
          <code>userId</code>{" "}
          {t("onboarding.addUserIdSuffix", {
            defaultValue: "to your traces.",
          })}
        </p>
        <ActionButton
          href="https://langfuse.com/docs/observability/features/users"
          variant="default"
        >
          {t("onboarding.readDocs", { defaultValue: "Read the docs" })}
        </ActionButton>
      </div>
    </SplashScreen>
  );
}
