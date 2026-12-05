import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { languageAlternates, LOGO, OG_LOCALE, siteUrl } from "@/config/site";
import { routing, type Locale } from "@/i18n/routing";

/**
 * Metadata shared by every page of a locale: title template, description, Open Graph / Twitter card and, when
 * SITE_URL is configured, `metadataBase` so relative URLs become absolute. Canonical/hreflang are added per page
 * (`pageAlternates`) — a layout-level canonical would also land on the 404 and style-guide pages.
 */
export async function localeMetadata(locale: Locale): Promise<Metadata> {
  const t = await getTranslations({ locale, namespace: "metadata" });
  const base = siteUrl();
  const title = t("title");
  const description = t("description");
  const images = [{ url: LOGO.path, width: LOGO.width, height: LOGO.height, alt: t("siteName") }];
  return {
    ...(base && { metadataBase: base }),
    applicationName: t("siteName"),
    title: { default: title, template: `%s · ${t("siteName")}` },
    description,
    openGraph: {
      type: "website",
      siteName: t("siteName"),
      title,
      description,
      locale: OG_LOCALE[locale],
      alternateLocale: routing.locales.filter((other) => other !== locale).map((other) => OG_LOCALE[other]),
      // Absolute URLs are required by Open Graph; without SITE_URL there is no trustworthy host, so no image/url.
      ...(base && { images }),
    },
    twitter: { card: "summary", title, description, ...(base && { images: [LOGO.path] }) },
  };
}

/** Canonical + hreflang for a page at `path` below the locale (e.g. "" for the landing page). */
export function pageAlternates(locale: Locale, path = ""): Metadata["alternates"] | undefined {
  if (!siteUrl()) return undefined; // relative canonicals would resolve against an unknown host
  return { canonical: `/${locale}${path}`, languages: languageAlternates(path) };
}

/**
 * schema.org Organization + WebSite for the landing page. Only facts the site already states: name, address,
 * logo, languages — no contact data, social profiles or other details that DevTech has not supplied.
 */
export function structuredData(locale: Locale, description: string): object[] | null {
  const base = siteUrl();
  if (!base) return null;
  const origin = base.origin;
  const organization = {
    "@type": "Organization",
    "@id": `${origin}/#organization`,
    name: "DevTech",
    url: `${origin}/`,
    logo: { "@type": "ImageObject", url: `${origin}${LOGO.path}`, width: LOGO.width, height: LOGO.height },
  };
  const website = {
    "@type": "WebSite",
    "@id": `${origin}/#website`,
    name: "DevTech",
    url: `${origin}/${locale}`,
    description,
    inLanguage: locale,
    publisher: { "@id": organization["@id"] },
  };
  return [organization, website];
}

/** JSON for a `<script type="application/ld+json">`: `<` is escaped so content can never close the script tag. */
export function jsonLd(data: object): string {
  return JSON.stringify({ "@context": "https://schema.org", "@graph": data }).replace(/</g, "\\u003c");
}
