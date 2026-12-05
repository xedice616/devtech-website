import { routing, type Locale } from "@/i18n/routing";

/**
 * Public site address for canonical URLs, hreflang, Open Graph, the sitemap and structured data.
 *
 * Read at request time from `SITE_URL` (server-only, e.g. "https://example.az" — no domain is hard-coded; production
 * sets it from deploy/.env). Without a valid http(s) URL the site still works, but absolute URLs are omitted and
 * robots.txt asks crawlers not to index anything, so an unconfigured or preview deployment is never indexed under the
 * wrong host.
 */
export function siteUrl(env: Record<string, string | undefined> = process.env): URL | null {
  const raw = env.SITE_URL?.trim();
  if (!raw) return null;
  try {
    const url = new URL(raw);
    if (url.protocol !== "https:" && url.protocol !== "http:") return null;
    return new URL(url.origin); // origin only: no path, query or trailing slash
  } catch {
    return null;
  }
}

/** Open Graph locale codes for the two site languages. */
export const OG_LOCALE: Record<Locale, string> = { az: "az_AZ", en: "en_US" };

/** Path of a page in every locale, for `alternates.languages` (hreflang). AZ is also the x-default. */
export function languageAlternates(path = ""): Record<string, string> {
  const entries: Record<string, string> = Object.fromEntries(routing.locales.map((locale) => [locale, `/${locale}${path}`]));
  entries["x-default"] = `/${routing.defaultLocale}${path}`;
  return entries;
}

/** The official logo (public/brand), used as the share image and the Organization logo. */
export const LOGO = { path: "/brand/devtech-logo.jpeg", width: 1254, height: 1254 } as const;
