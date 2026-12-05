/**
 * Liveness probe for the container health check (deploy/compose.yml): the Next.js server is up and answering.
 * Deliberately independent of the backend — a backend outage must not restart the frontend, and the pages already
 * degrade gracefully when content cannot be loaded. Excluded from the locale proxy (src/proxy.ts).
 */
export const dynamic = "force-dynamic";

export function GET() {
  return new Response("ok", { headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" } });
}
