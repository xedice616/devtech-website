import type { MetadataRoute } from "next";
import { languageAlternates, siteUrl } from "@/config/site";
import { routing } from "@/i18n/routing";

// SITE_URL is read at request time (runtime configuration), not baked in at build time.
export const dynamic = "force-dynamic";

/**
 * The indexable pages: the landing page in each language, with hreflang alternates. The style guide (noindex) and
 * 404 pages are not listed. No `lastModified`: the content has no reliable change date to report.
 * Without SITE_URL the sitemap is empty (absolute URLs need a known host; robots.txt then blocks crawling anyway).
 */
export default function sitemap(): MetadataRoute.Sitemap {
  const base = siteUrl();
  if (!base) return [];
  const absolute = (path: string) => new URL(path, base).toString();
  const languages = Object.fromEntries(Object.entries(languageAlternates()).map(([lang, path]) => [lang, absolute(path)]));
  return routing.locales.map((locale) => ({
    url: absolute(`/${locale}`),
    changeFrequency: "weekly",
    priority: locale === routing.defaultLocale ? 1 : 0.9,
    alternates: { languages },
  }));
}
