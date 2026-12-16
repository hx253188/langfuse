import { useTranslation } from "react-i18next";
import {
  SplashScreen,
  type ValueProposition,
} from "@/src/components/ui/SplashScreen";
import { ThumbsUp, Star, LineChart, Code } from "@langfuse/icons";

export function ScoresOnboarding() {
  const { t } = useTranslation("common");
  const valuePropositions: ValueProposition[] = [
    {
      title: t("collectUserFeedback", {
        defaultValue: "Collect user feedback",
      }),
      description: t("collectUserFeedbackDescription", {
        defaultValue:
          "Gather thumbs up/down feedback from users to identify high and low quality outputs",
      }),
      icon: ThumbsUp,
    },
    {
      title: t("runModelBasedEvaluations", {
        defaultValue: "Run model-based evaluations",
      }),
      description: t("runModelBasedEvaluationsDescription", {
        defaultValue:
          "Use LLMs to automatically evaluate your application's outputs",
      }),
      icon: Star,
    },
    {
      title: t("trackQualityMetrics", {
        defaultValue: "Track quality metrics",
      }),
      description: t("trackQualityMetricsDescription", {
        defaultValue:
          "Monitor quality metrics over time to identify trends and issues",
      }),
      icon: LineChart,
    },
    {
      title: t("useCustomMetrics", { defaultValue: "Use custom metrics" }),
      description: t("useCustomMetricsDescription", {
        defaultValue:
          "Langfuse's scores are flexible and can be used to track any metric that's associated with an LLM application",
      }),
      icon: Code,
    },
  ];

  return (
    <SplashScreen
      title={t("getStartedWithScores", {
        defaultValue: "Get Started with Scores",
      })}
      description={t("getStartedWithScoresDescription", {
        defaultValue:
          "Scores allow you to evaluate the quality/safety of your LLM application through user feedback, model-based evaluations, or manual review. Scores can be used programmatically via the API and SDKs to track custom metrics.",
      })}
      valuePropositions={valuePropositions}
      secondaryAction={{
        label: t("learnMore", { defaultValue: "Learn More" }),
        href: "https://langfuse.com/docs/evaluation/evaluation-methods/custom-scores",
      }}
      videoSrc="https://static.langfuse.com/prod-assets/onboarding/scores-overview-v2.mp4"
    />
  );
}
