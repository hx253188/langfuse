import { type UseFormReturn } from "react-hook-form";
import { useTranslation } from "react-i18next";

import { Form } from "@/src/components/design-system/Form/Form";
import { type MonitorAutomationFormValues } from "../helpers/monitorAutomationFormSchema";
import { stripUrlScheme } from "../helpers/stripUrlScheme";

const dispatchDocsUrl =
  "https://docs.github.com/en/rest/repos/repos#create-a-repository-dispatch-event";
const createTokenUrl =
  "https://github.com/settings/tokens/new?scopes=repo&description=Melwatch%20Automation";

/** GitHubDispatchActionFields collects the repository dispatch endpoint, event type, and token. */
export function GitHubDispatchActionFields({
  form,
}: {
  form: UseFormReturn<MonitorAutomationFormValues>;
}) {
  const { t } = useTranslation("monitors");
  return (
    <>
      <Form.InputField
        control={form.control}
        name="githubDispatch.url"
        label={t("repositoryDispatchUrl", {
          defaultValue: "Repository dispatch URL",
        })}
        transformValue={stripUrlScheme}
        valuePrefix="https://"
        inputMode="url"
        placeholder="api.github.com/repos/owner/repo/dispatches"
        description={[
          {
            type: "text",
            text: t("repositoryDispatchDescription", {
              defaultValue: "GitHub API endpoint for repository dispatch. ",
            }),
          },
          {
            type: "link",
            text: t("learnMore", { defaultValue: "Learn more" }),
            href: dispatchDocsUrl,
          },
        ]}
      />
      <Form.InputField
        control={form.control}
        name="githubDispatch.eventType"
        label={t("eventType", { defaultValue: "Event type" })}
        placeholder={t("eventTypePlaceholder", {
          defaultValue: "e.g. melwatch-alert",
        })}
        description={[
          {
            type: "text",
            text: t("eventTypeDescriptionPrefix", {
              defaultValue: "Add this to the ",
            }),
          },
          { type: "code", text: "on.repository_dispatch.types" },
          {
            type: "text",
            text: t("eventTypeDescriptionSuffix", {
              defaultValue: " filter in your workflow.",
            }),
          },
        ]}
      />
      <Form.PasswordInputField
        control={form.control}
        name="githubDispatch.githubToken"
        label={t("githubPat", {
          defaultValue: "GitHub personal access token",
        })}
        placeholder="ghp_..."
        description={[
          {
            type: "text",
            text: t("githubPatDescriptionPrefix", {
              defaultValue: "GitHub PAT with ",
            }),
          },
          { type: "code", text: "repo" },
          {
            type: "text",
            text: t("githubPatDescriptionSuffix", {
              defaultValue: " scope for repository dispatch. ",
            }),
          },
          {
            type: "link",
            text: t("createToken", { defaultValue: "Create token" }),
            href: createTokenUrl,
          },
        ]}
      />
    </>
  );
}
