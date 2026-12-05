import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin("./src/i18n/request.ts");

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  // Self-contained server bundle for the Docker image (frontend/Dockerfile sets NEXT_OUTPUT=standalone). Local
  // `npm run build && npm start` keeps the default output.
  output: process.env.NEXT_OUTPUT === "standalone" ? "standalone" : undefined,
  // ARCHITECTURE §4: the browser only talks to Next.js; `/api/*` is forwarded to the Spring Boot backend (one origin,
  // no CORS, backend not exposed). Without API_INTERNAL_URL there is no rewrite and `/api/*` answers 404, which the
  // contact form reports as a failure — it never fakes success.
  async rewrites() {
    const backend = process.env.API_INTERNAL_URL?.replace(/\/+$/, "");
    return backend ? [{ source: "/api/:path*", destination: `${backend}/api/:path*` }] : [];
  },
};

export default withNextIntl(nextConfig);
