import createMiddleware from "next-intl/middleware";
import { routing } from "./i18n/routing";

/** Next.js 16 "proxy" (formerly middleware): `/` → `/az` or `/en` by Accept-Language, fallback `az`. */
export default createMiddleware(routing);

export const config = {
  // Everything except API routes, Next internals and files with an extension (images, favicon…).
  matcher: "/((?!api|_next|_vercel|.*\\..*).*)",
};
