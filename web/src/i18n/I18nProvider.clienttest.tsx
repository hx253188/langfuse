import { act, render, screen } from "@testing-library/react";
import { useTranslation } from "react-i18next";
import { afterEach, describe, expect, it } from "vitest";
import { I18nProvider } from "./I18nProvider";
import { getBrowserI18nInstance } from "./client";

function Probe() {
  const { t } = useTranslation("common");
  return <div>{t("language.label")}</div>;
}

function FallbackProbe() {
  const { t } = useTranslation("common");
  return <div>{t("fallbackTest.sample")}</div>;
}

describe("I18nProvider", () => {
  afterEach(() => {
    // The browser singleton is shared across tests in this file; reset so
    // assertions start from the default locale and clear the cookie writes.
    getBrowserI18nInstance().changeLanguage("en");
    document.cookie = "lf_locale=;path=/;max-age=0";
  });

  it("renders the en catalog by default", () => {
    render(
      <I18nProvider>
        <Probe />
      </I18nProvider>,
    );
    expect(screen.getByText("Language")).toBeInTheDocument();
    expect(document.documentElement.lang).toBe("en");
  });

  it("switches language at runtime and persists cookie + html lang", async () => {
    render(
      <I18nProvider>
        <Probe />
      </I18nProvider>,
    );
    const instance = getBrowserI18nInstance();
    await act(async () => {
      await instance.changeLanguage("zh");
    });
    expect(screen.getByText("语言")).toBeInTheDocument();
    expect(document.cookie).toContain("lf_locale=zh");
    expect(document.documentElement.lang).toBe("zh");
    await act(async () => {
      await instance.changeLanguage("en");
    });
    expect(screen.getByText("Language")).toBeInTheDocument();
    expect(document.documentElement.lang).toBe("en");
  });

  it("falls back to the en value for keys missing from zh", async () => {
    render(
      <I18nProvider>
        <FallbackProbe />
      </I18nProvider>,
    );
    const instance = getBrowserI18nInstance();
    await act(async () => {
      await instance.changeLanguage("zh");
    });
    // zh/common.json does not carry fallbackTest.sample; the en value renders.
    expect(screen.getByText("English only")).toBeInTheDocument();
  });
});
