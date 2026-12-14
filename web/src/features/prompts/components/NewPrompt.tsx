import { StringParam, useQueryParam } from "use-query-params";
import { useTranslation } from "react-i18next";
import { NewPromptForm } from "@/src/features/prompts/components/NewPromptForm/NewPromptForm";
import useProjectIdFromURL from "@/src/hooks/useProjectIdFromURL";
import { api } from "@/src/utils/api";
import Page from "@/src/components/layouts/Page";

export const NewPrompt = () => {
  const { t } = useTranslation("prompts");
  const projectId = useProjectIdFromURL();
  const [initialPromptId] = useQueryParam("promptId", StringParam);

  const { data: initialPrompt, isLoading } = api.prompts.byId.useQuery(
    {
      projectId: projectId as string, // Typecast as query is enabled only when projectId is present
      id: initialPromptId ?? "",
    },
    {
      enabled: Boolean(initialPromptId && projectId),
      refetchOnWindowFocus: false,
      refetchOnReconnect: false,
    },
  );

  if (isLoading) {
    return <div className="p-3">Loading...</div>;
  }

  const breadcrumb: { name: string; href?: string }[] = [
    {
      name: t("new.breadcrumbPrompts", { defaultValue: "Prompts" }),
      href: `/project/${projectId}/prompts/`,
    },
    {
      name: t("new.breadcrumbNewPrompt", { defaultValue: "New prompt" }),
    },
  ];

  if (initialPrompt) {
    breadcrumb.pop(); // Remove "New prompt"
    breadcrumb.push(
      {
        name: initialPrompt.name,
        href: `/project/${projectId}/prompts/${encodeURIComponent(initialPrompt.name)}`,
      },
      { name: t("new.breadcrumbNewVersion", { defaultValue: "New version" }) },
    );
  }

  return (
    <Page
      withPadding
      scrollable
      headerProps={{
        title: initialPrompt
          ? t("new.versionTitle", {
              defaultValue: "{{name}} \u2014 New version",
              name: initialPrompt.name,
            })
          : t("new.createTitle", { defaultValue: "Create new prompt" }),
        help: {
          description: t("new.helpDescription", {
            defaultValue:
              "Manage and version your prompts in Langfuse. Edit and update them via the UI and SDK. Retrieve the production version via the SDKs. Learn more in the docs.",
          }),
          href: "https://langfuse.com/docs/prompts",
        },
        breadcrumb: breadcrumb,
      }}
    >
      {initialPrompt ? (
        <p className="text-muted-foreground text-sm">
          {t("new.immutableNotice", {
            defaultValue:
              "Prompts are immutable in Langfuse. To update a prompt, create a new version.",
          })}
        </p>
      ) : null}
      <div className="my-8">
        <NewPromptForm {...{ initialPrompt }} />
      </div>
    </Page>
  );
};
