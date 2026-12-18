import { useTranslation } from "react-i18next";
import { Bot, Gauge, Zap, BarChart4 } from "@langfuse/icons";

import {
  type ActionConfig,
  SplashScreen,
  type ValueProposition,
} from "@/src/components/ui/SplashScreen";

const getLlmAsJudgeValuePropositions = (
  t: ReturnType<typeof useTranslation<"common">>["t"],
): ValueProposition[] => [
  {
    title: t("automateEvaluations", { defaultValue: "Automate evaluations" }),
    description: t("automateEvaluationsDescription", {
      defaultValue:
        "Use LLM-as-a-judge to automatically evaluate your traces without manual review",
    }),
    icon: Bot,
  },
  {
    title: t("measureQuality", { defaultValue: "Measure quality" }),
    description: t("measureQualityDescription", {
      defaultValue:
        "Create custom evaluation criteria to measure the quality of your LLM outputs",
    }),
    icon: Gauge,
  },
  {
    title: t("scaleEfficiently", { defaultValue: "Scale efficiently" }),
    description: t("scaleEfficientlyDescription", {
      defaultValue:
        "Evaluate thousands of traces automatically with customizable sampling rates",
    }),
    icon: Zap,
  },
  {
    title: t("trackPerformance", { defaultValue: "Track performance" }),
    description: t("trackPerformanceDescription", {
      defaultValue:
        "Monitor evaluation metrics over time to identify trends and improvements",
    }),
    icon: BarChart4,
  },
];

export function EvaluatorsOnboardingView({
  codeEvaluatorLanguageDescription,
  createEvaluatorAction,
}: {
  codeEvaluatorLanguageDescription: string | null;
  createEvaluatorAction: ActionConfig;
}) {
  const { t } = useTranslation("common");
  if (codeEvaluatorLanguageDescription) {
    return (
      <SplashScreen
        title={t("getStartedWithEvaluations", {
          defaultValue: "Get started with evaluations",
        })}
        description={
          <>
            {t("getStartedWithEvaluationsDescriptionLead", {
              defaultValue:
                "Use evaluators to score traces and observations automatically. Melwatch supports two evaluator types:",
            })}
            <ul className="text-muted-foreground mx-auto mt-2 max-w-2xl list-disc space-y-2 pl-5 text-left text-sm">
              <li>
                <span className="text-foreground font-bold">
                  {t("llmAsJudgeEvaluatorsLabel", {
                    defaultValue: "LLM-as-a-judge evaluators",
                  })}
                </span>{" "}
                {t("llmAsJudgeEvaluatorsDescription", {
                  defaultValue:
                    "use an LLM to score outputs against natural-language criteria.",
                })}
              </li>
              <li>
                <span className="text-foreground font-bold">
                  {t("codeEvaluatorsLabel", {
                    defaultValue: "Code evaluators",
                  })}
                </span>{" "}
                {t("codeEvaluatorsDescription", {
                  defaultValue:
                    "use {{language}} logic for deterministic, custom scoring.",
                  language: codeEvaluatorLanguageDescription,
                })}
              </li>
            </ul>
          </>
        }
        primaryAction={createEvaluatorAction}
        secondaryAction={{
          label: t("learnMore", { defaultValue: "Learn More" }),
          href: "https://langfuse.com/docs/evaluation",
        }}
      />
    );
  }

  return (
    <SplashScreen
      title={t("getStartedWithLlmAsJudge", {
        defaultValue: "Get Started with LLM-as-a-Judge Evaluations",
      })}
      description={t("getStartedWithLlmAsJudgeDescription", {
        defaultValue:
          "Create evaluation templates and evaluators to automatically score your traces with LLM-as-a-judge. Set up custom evaluation criteria and let AI help you measure the quality of your outputs.",
      })}
      valuePropositions={getLlmAsJudgeValuePropositions(t)}
      primaryAction={createEvaluatorAction}
      secondaryAction={{
        label: t("learnMore", { defaultValue: "Learn More" }),
        href: "https://langfuse.com/docs/evaluation/evaluation-methods/llm-as-a-judge",
      }}
      videoSrc="https://static.langfuse.com/prod-assets/onboarding/scores-llm-as-a-judge-overview-v1.mp4"
    />
  );
}
