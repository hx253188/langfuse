import {
  SplashScreen,
  type ValueProposition,
} from "@/src/components/ui/SplashScreen";
import { FileText, GitBranch, Zap, BarChart4 } from "@langfuse/icons";
import { useTranslation } from "react-i18next";

export function PromptsOnboarding({ projectId }: { projectId: string }) {
  const { t } = useTranslation("prompts");
  const valuePropositions: ValueProposition[] = [
    {
      title: t("onboarding.decoupledTitle", {
        defaultValue: "Decoupled from code",
      }),
      description: t("onboarding.decoupledDescription", {
        defaultValue:
          "Deploy new prompts without application redeployment, making updates faster and easier",
      }),
      icon: FileText,
    },
    {
      title: t("onboarding.editTitle", {
        defaultValue: "Edit in UI or programmatically",
      }),
      description: t("onboarding.editDescription", {
        defaultValue:
          "Non-technical users can easily edit prompts in the UI. Developers can optionally update prompts programmatically via the API and SDKs",
      }),
      icon: GitBranch,
    },
    {
      title: t("onboarding.performanceTitle", {
        defaultValue: "Performance optimized",
      }),
      description: t("onboarding.performanceDescription", {
        defaultValue:
          "Client-side caching prevents latency or availability issues for your applications",
      }),
      icon: Zap,
    },
    {
      title: t("onboarding.metricsTitle", {
        defaultValue: "Compare metrics",
      }),
      description: t("onboarding.metricsDescription", {
        defaultValue:
          "Track latency, cost, and evaluation metrics across different prompt versions",
      }),
      icon: BarChart4,
    },
  ];

  return (
    <SplashScreen
      title={t("onboarding.title", {
        defaultValue: "Get Started with Prompt Management",
      })}
      description={t("onboarding.description", {
        defaultValue:
          "Langfuse Prompt Management helps you centrally manage, version control, and collaboratively iterate on your prompts. Start using prompt management to improve your LLM application's performance and maintainability.",
      })}
      valuePropositions={valuePropositions}
      primaryAction={{
        label: t("onboarding.createPrompt", {
          defaultValue: "Create Prompt",
        }),
        href: `/project/${projectId}/prompts/new`,
      }}
      secondaryAction={{
        label: t("onboarding.learnMore", { defaultValue: "Learn More" }),
        href: "https://langfuse.com/docs/prompt-management/get-started",
      }}
    />
  );
}
