import { useTranslation } from "react-i18next";
import { cn } from "@/src/utils/tailwind";
import { usePostHogClientCapture } from "@/src/features/posthog-analytics/usePostHogClientCapture";
import { LOCALES, type Locale } from "@/src/i18n/locale-cookie";

const LOCALE_LABELS: Record<Locale, string> = {
  en: "EN",
  zh: "中文",
};

// Mirrors ThemeToggle: an inline two-option toggle rendered as a user-menu
// action row. Switching calls `changeLanguage` on the app instance; the
// `languageChanged` subscription in I18nProvider is the single cookie write
// point, so this component only changes language and reports the action.
export function LanguageToggle() {
  const capture = usePostHogClientCapture();
  const { t, i18n } = useTranslation("common");
  const currentLocale = i18n.language as Locale;

  return (
    <div className="flex items-center space-x-1">
      <span className="mr-2">{t("language.label")}</span>
      {LOCALES.map((locale) => (
        <div key={locale} title={LOCALE_LABELS[locale]}>
          <button
            type="button"
            className={cn(
              currentLocale === locale ? "text-primary-accent" : "",
              "hover:bg-input hover:text-primary-accent rounded-sm px-1.5 py-1",
            )}
            onClick={(e) => {
              e.preventDefault();
              if (locale === currentLocale) return;
              i18n.changeLanguage(locale);
              capture("user_settings:locale_changed", { locale });
            }}
          >
            {LOCALE_LABELS[locale]}
          </button>
        </div>
      ))}
    </div>
  );
}
