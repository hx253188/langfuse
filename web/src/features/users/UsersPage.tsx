import { useTranslation } from "react-i18next";
import { useRouter } from "next/router";
import Page from "@/src/components/layouts/Page";
import { UsersOnboarding } from "@/src/components/onboarding/UsersOnboarding";
import { useReadPath } from "@/src/features/events/hooks/useReadPath";
import { api } from "@/src/utils/api";
import { UsersTable } from "@/src/features/users/UsersTable";

export default function UsersPage() {
  const { t } = useTranslation("nav");
  const { t: tSessions } = useTranslation("sessions");
  const router = useRouter();
  const projectId = router.query.projectId as string;
  const { isV4 } = useReadPath();

  // Check if the user has any users
  const { data: hasAnyUser, isLoading } = api.users.hasAny.useQuery(
    { projectId },
    {
      enabled: !!projectId && !isV4,
      trpc: {
        context: {
          skipBatch: true,
        },
      },
      refetchInterval: 10_000,
    },
  );

  const { data: hasAnyUserFromEvents, isLoading: isLoadingFromEvents } =
    api.users.hasAnyFromEvents.useQuery(
      { projectId },
      {
        enabled: !!projectId && isV4,
        trpc: {
          context: {
            skipBatch: true,
          },
        },
        refetchInterval: 10_000,
      },
    );

  const hasUsers = isV4 ? hasAnyUserFromEvents : hasAnyUser;
  const isLoadingUsers = isV4 ? isLoadingFromEvents : isLoading;
  const showOnboarding = !isLoadingUsers && !hasUsers;

  return (
    <Page
      headerProps={{
        title: t("nav:Users", { defaultValue: "Users" }),
        divider: false,
        help: {
          description: (
            <>
              {tSessions("page.usersHelpPrefix", {
                defaultValue:
                  "Attribute data in Melwatch to a user by adding a userId to your traces. See",
              })}{" "}
              <a
                href="https://langfuse.com/docs/observability/features/users"
                target="_blank"
                rel="noopener noreferrer"
                className="decoration-primary/30 hover:decoration-primary underline"
                onClick={(e) => e.stopPropagation()}
              >
                {tSessions("page.docs", { defaultValue: "docs" })}
              </a>{" "}
              {tSessions("page.learnMore", { defaultValue: "to learn more." })}
            </>
          ),
          href: "https://langfuse.com/docs/observability/features/users",
        },
      }}
      scrollable={showOnboarding}
    >
      {/* Show onboarding screen if user has no users */}
      {showOnboarding ? (
        <UsersOnboarding />
      ) : (
        <UsersTable isV4={isV4} showControlsInPageHeader />
      )}
    </Page>
  );
}
