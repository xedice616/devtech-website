import { defineRouting } from "next-intl/routing";

/** AZ is the default and fallback locale (ARCHITECTURE §2). URLs are always prefixed: /az, /en. */
export const routing = defineRouting({
  locales: ["az", "en"],
  defaultLocale: "az",
  localePrefix: "always",
});

export type Locale = (typeof routing.locales)[number];
