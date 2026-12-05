import { parseServerErrors, type ContactErrors, type ContactValues } from "@/lib/validation/contact";

/**
 * Browser-side boundary for `POST /api/v1/contact` (API.md "Contact endpoint"). The request goes to the same
 * origin; Next.js rewrites `/api/*` to the backend (ARCHITECTURE §4), so the backend is never called directly.
 *
 * Only `202 Accepted` counts as success (the backend has stored the message). `400` carries field codes, `429` the
 * rate limit; anything else — server error, timeout, network error, backend unreachable — is reported as a failure,
 * so the form never pretends a message was sent.
 */

export type ContactOutcome =
  | { kind: "accepted" }
  | { kind: "invalid"; errors: ContactErrors }
  | { kind: "rateLimited" }
  | { kind: "failed" };

const TIMEOUT_MS = 15000;

export async function sendContactMessage(
  values: ContactValues & { locale: string; website: string },
  fetcher: typeof fetch = fetch,
): Promise<ContactOutcome> {
  try {
    const response = await fetcher("/api/v1/contact", {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/problem+json, application/json" },
      body: JSON.stringify(values),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    if (response.status === 202) return { kind: "accepted" };
    if (response.status === 429) return { kind: "rateLimited" };
    if (response.status === 400) {
      const errors = parseServerErrors(await response.json().catch(() => null));
      return Object.keys(errors).length > 0 ? { kind: "invalid", errors } : { kind: "failed" };
    }
    return { kind: "failed" };
  } catch {
    return { kind: "failed" };
  }
}
