import { useContext } from "react";
import { I18nContext, useTranslation } from "react-i18next";

import { getBrowserI18nInstance } from "@/src/i18n/client";

/**
 * Translation hook for the ai-gateway pages, bound to the `ai-gateway`
 * namespace. Prefers the I18nProvider context instance (zh catalog from the
 * app cookie) and falls back to the app's browser singleton when rendered
 * outside the provider (Storybook/clienttests), so `defaultValue`
 * interpolation keeps working there.
 */
export function useGatewayTranslation() {
  const context = useContext(I18nContext);
  const i18n = context?.i18n ?? getBrowserI18nInstance();
  return useTranslation("ai-gateway", { i18n });
}
