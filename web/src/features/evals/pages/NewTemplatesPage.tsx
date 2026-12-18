import { useTranslation } from "react-i18next";
import Page from "@/src/components/layouts/Page";
import { EvalTemplateForm } from "@/src/features/evals/components/EvalTemplateForm";
import { useHasProjectAccess } from "@/src/features/rbac/utils/checkProjectAccess";
import { useRouter } from "next/router";

export default function NewTemplatesPage() {
  const { t } = useTranslation("evals");
  const router = useRouter();
  const projectId = router.query.projectId as string;

  const hasAccess = useHasProjectAccess({
    projectId,
    scope: "evaluator:CUD",
  });

  if (!hasAccess) {
    return (
      <div>
        {t("noPageAccess", {
          defaultValue: "You do not have access to this page.",
        })}
      </div>
    );
  }

  return (
    <Page
      withPadding
      scrollable
      headerProps={{
        title: t("createCustomEvaluator", {
          defaultValue: "Create custom evaluator",
        }),
        breadcrumb: [
          {
            name: t("evaluators", { defaultValue: "Evaluators" }),
            href: `/project/${projectId}/evals/templates`,
          },
        ],
      }}
    >
      <EvalTemplateForm
        projectId={projectId}
        isEditing={true}
        useDialog={false}
      />
    </Page>
  );
}
