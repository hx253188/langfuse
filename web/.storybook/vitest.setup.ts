import { beforeEach } from "vitest";
import { commands } from "vitest/browser";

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
 */
beforeEach(async () => {
  await getBrowserI18nInstance().changeLanguage("en");
  await commands.resetStorybookPointer();
});
