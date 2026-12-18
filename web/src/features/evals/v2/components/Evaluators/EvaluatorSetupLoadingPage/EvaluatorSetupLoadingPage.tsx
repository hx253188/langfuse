import { useTranslation } from "react-i18next";
import Page from "@/src/components/layouts/Page";
import { EvaluatorSetupLoadingState } from "./EvaluatorSetupLoadingState";

export function EvaluatorSetupLoadingPage({
  mode,
  projectId,
}: {
  mode: "create" | "edit";
  projectId?: string;
}) {
  const { t } = useTranslation("evals");
  return (
    <Page
      headerProps={{
        title:
          mode === "create"
            ? t("newEvaluator", { defaultValue: "New evaluator" })
            : t("configureEvaluator", {
                defaultValue: "Configure evaluator",
              }),
        breadcrumb: projectId
          ? [
              {
                name: t("evaluators", { defaultValue: "Evaluators" }),
                href: `/project/${projectId}/evals`,
              },
            ]
          : undefined,
      }}
    >
      <EvaluatorSetupLoadingState mode={mode} />
    </Page>
  );
}
