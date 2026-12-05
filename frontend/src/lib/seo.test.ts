import { afterEach, describe, expect, it, vi } from "vitest";
import az from "../../messages/az.json";
import en from "../../messages/en.json";
import robots from "@/app/robots";
import sitemap from "@/app/sitemap";
import { languageAlternates, siteUrl } from "@/config/site";
import { jsonLd, localeMetadata, pageAlternates, structuredData } from "./seo";

// next-intl's server API needs a request scope; the real message files are used instead.
vi.mock("next-intl/server", () => ({
  getTranslations: async ({ locale }: { locale: "az" | "en" }) => {
    const messages = locale === "az" ? az.metadata : en.metadata;
    return (key: keyof typeof messages) => messages[key];
  },
}));

afterEach(() => vi.unstubAllEnvs());

describe("siteUrl", () => {
  it("accepts an http(s) URL and keeps only its origin", () => {
    expect(siteUrl({ SITE_URL: "https://example.test/some/path/" })?.toString()).toBe("https://example.test/");
    expect(siteUrl({ SITE_URL: " http://localhost:3000 " })?.origin).toBe("http://localhost:3000");
  });

  it("rejects missing, malformed and non-web values", () => {
    expect(siteUrl({})).toBeNull();
    expect(siteUrl({ SITE_URL: "" })).toBeNull();
    expect(siteUrl({ SITE_URL: "example.test" })).toBeNull();
    expect(siteUrl({ SITE_URL: "javascript:alert(1)" })).toBeNull();
  });
});

describe("with SITE_URL", () => {
  it("metadata has a base URL, localized title/description, Open Graph and Twitter card", async () => {
    vi.stubEnv("SITE_URL", "https://example.test");
    const meta = await localeMetadata("en");
    expect(meta.metadataBase?.toString()).toBe("https://example.test/");
    expect(meta.title).toEqual({ default: en.metadata.title, template: "%s · DevTech" });
    expect(meta.description).toBe(en.metadata.description);
    expect(meta.openGraph).toMatchObject({ type: "website", siteName: "DevTech", locale: "en_US", alternateLocale: ["az_AZ"] });
    expect(meta.openGraph?.images).toEqual([expect.objectContaining({ url: "/brand/devtech-logo.jpeg", width: 1254, height: 1254 })]);
    expect(meta.twitter).toMatchObject({ card: "summary", images: ["/brand/devtech-logo.jpeg"] });
    expect((await localeMetadata("az")).openGraph).toMatchObject({ locale: "az_AZ", alternateLocale: ["en_US"] });
  });

  it("canonical points to the page itself; hreflang lists both languages and AZ as x-default", () => {
    vi.stubEnv("SITE_URL", "https://example.test");
    expect(pageAlternates("en")).toEqual({ canonical: "/en", languages: { az: "/az", en: "/en", "x-default": "/az" } });
    expect(pageAlternates("az")?.canonical).toBe("/az");
    expect(languageAlternates("/x")).toEqual({ az: "/az/x", en: "/en/x", "x-default": "/az/x" });
  });

  it("sitemap lists /az and /en with absolute hreflang alternates", () => {
    vi.stubEnv("SITE_URL", "https://example.test");
    const entries = sitemap();
    expect(entries.map((entry) => entry.url)).toEqual(["https://example.test/az", "https://example.test/en"]);
    for (const entry of entries) {
      expect(entry.alternates?.languages).toEqual({
        az: "https://example.test/az",
        en: "https://example.test/en",
        "x-default": "https://example.test/az",
      });
      expect(entry.lastModified).toBeUndefined();
    }
  });

  it("robots allows the site, keeps crawlers off the API and announces the sitemap", () => {
    vi.stubEnv("SITE_URL", "https://example.test");
    expect(robots()).toEqual({
      rules: { userAgent: "*", allow: "/", disallow: "/api/" },
      sitemap: "https://example.test/sitemap.xml",
    });
  });

  it("structured data states only name, URL, logo, description and language", () => {
    vi.stubEnv("SITE_URL", "https://example.test");
    const [organization, website] = structuredData("az", "desc") as Record<string, unknown>[];
    expect(organization).toEqual({
      "@type": "Organization",
      "@id": "https://example.test/#organization",
      name: "DevTech",
      url: "https://example.test/",
      logo: { "@type": "ImageObject", url: "https://example.test/brand/devtech-logo.jpeg", width: 1254, height: 1254 },
    });
    expect(website).toMatchObject({ "@type": "WebSite", url: "https://example.test/az", inLanguage: "az", description: "desc" });
    expect(Object.keys(organization!)).not.toEqual(expect.arrayContaining(["sameAs", "email", "telephone", "address"]));
  });
});

describe("without SITE_URL", () => {
  it("omits everything that needs an absolute URL and blocks crawling", async () => {
    vi.stubEnv("SITE_URL", "");
    const meta = await localeMetadata("az");
    expect(meta.metadataBase).toBeUndefined();
    expect(meta.openGraph?.images).toBeUndefined();
    expect(meta.title).toEqual({ default: az.metadata.title, template: "%s · DevTech" });
    expect(pageAlternates("az")).toBeUndefined();
    expect(structuredData("az", "x")).toBeNull();
    expect(sitemap()).toEqual([]);
    expect(robots()).toEqual({ rules: { userAgent: "*", disallow: "/" } });
  });
});

describe("jsonLd", () => {
  it("wraps the graph and escapes < so the script tag cannot be closed early", () => {
    const out = jsonLd([{ name: "</script><script>alert(1)</script>" }]);
    expect(out).not.toContain("<");
    expect(JSON.parse(out)).toEqual({ "@context": "https://schema.org", "@graph": [{ name: "</script><script>alert(1)</script>" }] });
  });
});
