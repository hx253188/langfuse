import { beforeEach } from "vitest";
import { commands } from "vitest/browser";
import { setI18n } from "react-i18next";

import { getBrowserI18nInstance } from "../src/i18n/client";

declare module "vitest/browser" {
  interface BrowserCommands {
    resetStorybookPointer: () => Promise<void>;
  }
}

/**
 * Story assertions are written against the English catalog. The browser
 * singleton otherwise detects the machine's navigator languages, which makes
 * translated components render non-deterministically on non-English machines.
 *
 * Registering the singleton as the react-i18next default instance also gives
 * components using plain `useTranslation` (no provider in Storybook) a real
 * initialized instance, so interpolated defaultValues render correctly.
 */
setI18n(getBrowserI18nInstance());

beforeEach(async () => {
  await getBrowserI18nInstance().changeLanguage("en");
  await commands.resetStorybookPointer();
});
