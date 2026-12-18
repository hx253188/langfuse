import { CalendarDays } from "@langfuse/icons";
import { useTranslation } from "react-i18next";
import { SidebarNavItem } from "@/src/components/nav/SidebarNavItem";
import { usePostHogClientCapture } from "@/src/features/posthog-analytics/usePostHogClientCapture";
import { useUiCustomization } from "@/src/ee/features/ui-customization/useUiCustomization";

export const BookACallButton = ({ isCollapsed }: { isCollapsed: boolean }) => {
  const capture = usePostHogClientCapture();
  const { t } = useTranslation("nav");
  const uiCustomization = useUiCustomization();

  return (
    <SidebarNavItem
      isCollapsed={isCollapsed}
      href={
        uiCustomization?.bookACallHref ??
        "https://cal.com/team/langfuse/welcome-to-langfuse"
      }
      isActive={false}
      opensInNewTab
      leading={<CalendarDays size="base" />}
      label={t("Book a call", { defaultValue: "Book a call" })}
      onClick={() => {
        capture("sidebar:book_a_call_clicked");
      }}
    />
  );
};
