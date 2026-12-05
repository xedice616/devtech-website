import type { MetadataRoute } from "next";
import { siteUrl } from "@/config/site";

export const dynamic = "force-dynamic";

/**
 * Configured site (SITE_URL set): everything may be crawled except the JSON API; the sitemap is announced.
 * Unconfigured (local, preview, misconfigured): crawling is disallowed so no copy is indexed under a wrong host.
 */
export default function robots(): MetadataRoute.Robots {
  const base = siteUrl();
  if (!base) return { rules: { userAgent: "*", disallow: "/" } };
  return {
    rules: { userAgent: "*", allow: "/", disallow: "/api/" },
    sitemap: new URL("/sitemap.xml", base).toString(),
  };
}
