/* eslint-disable @typescript-eslint/no-deprecated -- Legacy UI usage retained during migration to design-system components. */
import {
  SplashScreen,
  type ValueProposition,
} from "@/src/components/ui/SplashScreen";
import { ButtonWithIcon } from "@/src/components/ButtonWithIcon";
import { DialogTrigger } from "@/src/components/ui/dialog";
import { useTranslation } from "react-i18next";
import { CreateDatasetDialogController } from "@/src/features/datasets/components/CreateDatasetDialogController";
import {
  Database,
  Beaker,
  Zap,
  Code,
  LockIcon,
  PlusIcon,
} from "@langfuse/icons";

export function DatasetsOnboarding({ projectId }: { projectId: string }) {
  const { t } = useTranslation("datasets");
  const valuePropositions: ValueProposition[] = [
    {
      title: t("onboarding.continuousTitle", {
        defaultValue: "Continuous improvement",
      }),
      description: t("onboarding.continuousDescription", {
        defaultValue:
          "Create datasets from production edge cases to improve your application",
      }),
      icon: Zap,
    },
    {
      title: t("onboarding.preDeploymentTitle", {
        defaultValue: "Pre-deployment testing",
      }),
      description: t("onboarding.preDeploymentDescription", {
        defaultValue: "Benchmark new releases before deploying to production",
      }),
      icon: Beaker,
    },
    {
      title: t("onboarding.structuredTitle", {
        defaultValue: "Structured testing",
      }),
      description: t("onboarding.structuredDescription", {
        defaultValue:
          "Run experiments on collections of inputs and expected outputs",
      }),
      icon: Database,
    },
    {
      title: t("onboarding.customTitle", {
        defaultValue: "Custom workflows",
      }),
      description: t("onboarding.customDescription", {
        defaultValue:
          "Build custom workflows around your datasets via the API and SDKs, e.g. for fine-tuning, few-shotting",
      }),
      icon: Code,
    },
  ];

  return (
    <SplashScreen
      title={t("onboarding.title", {
        defaultValue: "Get Started with Datasets & Experiments",
      })}
      description={t("onboarding.description", {
        defaultValue:
          "Datasets in Langfuse are collections of inputs (and expected outputs) for your LLM application. You can run Experiments against these datasets to test new releases before deployment to production.",
      })}
      valuePropositions={valuePropositions}
      primaryAction={{
        label: t("onboarding.createDataset", {
          defaultValue: "Create Dataset",
        }),
        component: (
          <CreateDatasetDialogController
            projectId={projectId}
            target={{ type: "root" }}
          >
            {({ disabled, openDialog }) => (
              <DialogTrigger asChild>
                <ButtonWithIcon
                  size="lg"
                  disabled={disabled !== undefined}
                  onClick={openDialog}
                  variant="default"
                  icon={disabled === undefined ? PlusIcon : LockIcon}
                  text={t("newDataset", { defaultValue: "New dataset" })}
                />
              </DialogTrigger>
            )}
          </CreateDatasetDialogController>
        ),
      }}
      secondaryAction={{
        label: t("onboarding.learnMore", { defaultValue: "Learn More" }),
        href: "https://langfuse.com/docs/datasets",
      }}
      videoSrc="https://static.langfuse.com/prod-assets/onboarding/datasets-overview-v2.mp4"
    />
  );
}
