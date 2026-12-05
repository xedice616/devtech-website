/**
 * Content images are either files in `public/images/…` (stored as `/images/…`, optimised by next/image) or an
 * external CDN URL (CONTENT-GUIDE). No external host is configured for the optimiser, so external URLs are served
 * as-is (`unoptimized`) instead of failing; they still get fixed dimensions and lazy loading.
 */
export function isExternalImage(src: string): boolean {
  return !src.startsWith("/");
}
