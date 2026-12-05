import type { ApiResult, Faq, Partner, Person, PersonCategory, Project, Story, Track } from "./types";

/**
 * Server-side client for the six content endpoints (docs/API.md). Runs only in server components.
 *
 * - Base URL: `API_INTERNAL_URL` (ARCHITECTURE §4). Unset → every request reports a failure, so each section
 *   shows its "temporarily unavailable" state instead of breaking the page.
 * - Every call passes `?lang=` (the URL locale is the only source of truth).
 * - Responses are cached for an hour (ARCHITECTURE §5); failures are never cached, so the next request retries.
 * - A request never throws: it resolves to `{ ok: false }` on network errors, timeouts, non-2xx and bad JSON.
 */

const REVALIDATE_SECONDS = 3600;
const TIMEOUT_MS = 4000;

export type FetchLike = (input: string, init?: RequestInit & { next?: { revalidate?: number } }) => Promise<Response>;

export async function fetchContent<T>(
  path: string,
  params: Record<string, string>,
  { baseUrl = process.env.API_INTERNAL_URL, fetcher = fetch as FetchLike }: { baseUrl?: string; fetcher?: FetchLike } = {},
): Promise<ApiResult<T>> {
  if (!baseUrl) return { ok: false };
  const url = `${baseUrl.replace(/\/+$/, "")}/api/v1/${path}?${new URLSearchParams(params).toString()}`;
  try {
    const response = await fetcher(url, {
      headers: { Accept: "application/json" },
      signal: AbortSignal.timeout(TIMEOUT_MS),
      next: { revalidate: REVALIDATE_SECONDS },
    });
    if (!response.ok) return { ok: false };
    const data = (await response.json()) as unknown;
    if (!Array.isArray(data)) return { ok: false };
    return { ok: true, data: data as T };
  } catch {
    return { ok: false };
  }
}

export const getTracks = (lang: string) => fetchContent<Track[]>("tracks", { lang });

export const getPeople = (lang: string, categories: PersonCategory[]) =>
  fetchContent<Person[]>("people", { lang, category: categories.join(",") });

export const getProjects = (lang: string) => fetchContent<Project[]>("projects", { lang });

/** Both categories in one request; the Stories tabs filter on the client (INFORMATION-ARCHITECTURE §4). */
export const getStories = (lang: string) => fetchContent<Story[]>("stories", { lang });

export const getPartners = (lang: string) => fetchContent<Partner[]>("partners", { lang });

export const getFaqs = (lang: string) => fetchContent<Faq[]>("faqs", { lang });
