import { render, type RenderOptions } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import type { ReactElement } from "react";
import az from "../../messages/az.json";
import en from "../../messages/en.json";

export const MESSAGES = { az, en } as const;

/** Renders inside next-intl with the real message files. */
export function renderIntl(ui: ReactElement, { locale = "az", ...options }: { locale?: "az" | "en" } & RenderOptions = {}) {
  return render(
    <NextIntlClientProvider locale={locale} messages={MESSAGES[locale]} timeZone="Asia/Baku">
      {ui}
    </NextIntlClientProvider>,
    options,
  );
}
