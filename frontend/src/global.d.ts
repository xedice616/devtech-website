import type az from "../messages/az.json";
import type { routing } from "./i18n/routing";

/** Typed message keys: az.json is the reference shape; messages.test.ts keeps en.json identical. */
declare module "next-intl" {
  interface AppConfig {
    Locale: (typeof routing.locales)[number];
    Messages: typeof az;
  }
}
