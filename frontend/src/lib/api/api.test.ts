import { describe, expect, it, vi } from "vitest";
import { fetchContent, type FetchLike } from "./content.server";
import { sendContactMessage } from "./contact";

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });

describe("fetchContent", () => {
  it("builds the URL with lang and filters, and caches for an hour", async () => {
    const fetcher = vi.fn<FetchLike>().mockResolvedValue(json([{ slug: "a" }]));
    const result = await fetchContent("people", { lang: "en", category: "MENTOR,SPEAKER" }, { baseUrl: "http://api:8080/", fetcher });
    expect(result).toEqual({ ok: true, data: [{ slug: "a" }] });
    const [url, init] = fetcher.mock.calls[0]!;
    expect(url).toBe("http://api:8080/api/v1/people?lang=en&category=MENTOR%2CSPEAKER");
    expect(init?.next?.revalidate).toBe(3600);
  });

  it("reports a failure instead of throwing", async () => {
    expect(await fetchContent("tracks", { lang: "az" }, { baseUrl: undefined })).toEqual({ ok: false });
    expect(await fetchContent("tracks", { lang: "az" }, { baseUrl: "http://x", fetcher: vi.fn<FetchLike>().mockResolvedValue(json({}, 500)) })).toEqual({ ok: false });
    expect(await fetchContent("tracks", { lang: "az" }, { baseUrl: "http://x", fetcher: vi.fn<FetchLike>().mockRejectedValue(new Error("down")) })).toEqual({ ok: false });
    expect(await fetchContent("tracks", { lang: "az" }, { baseUrl: "http://x", fetcher: vi.fn<FetchLike>().mockResolvedValue(json({ not: "a list" })) })).toEqual({ ok: false });
  });
});

describe("sendContactMessage", () => {
  const values = { fullName: "Ad Soyad", email: "a@b.az", subject: "Salam", message: "Bir neçə söz yazıram.", locale: "az", website: "" };

  it("treats only 202 as success", async () => {
    expect(await sendContactMessage(values, vi.fn().mockResolvedValue(new Response(null, { status: 202 })))).toEqual({ kind: "accepted" });
    expect(await sendContactMessage(values, vi.fn().mockResolvedValue(new Response(null, { status: 200 })))).toEqual({ kind: "failed" });
  });

  it("reports a missing endpoint, rate limit and network errors honestly", async () => {
    expect(await sendContactMessage(values, vi.fn().mockResolvedValue(json({ status: 404 }, 404))).then((r) => r.kind)).toBe("failed");
    expect(await sendContactMessage(values, vi.fn().mockResolvedValue(new Response(null, { status: 429 }))).then((r) => r.kind)).toBe("rateLimited");
    expect(await sendContactMessage(values, vi.fn().mockRejectedValue(new TypeError("offline"))).then((r) => r.kind)).toBe("failed");
  });

  it("maps server validation codes to fields", async () => {
    const problem = { status: 400, errors: [{ field: "email", code: "email.invalid" }, { field: "message", code: "message.tooShort" }] };
    expect(await sendContactMessage(values, vi.fn().mockResolvedValue(json(problem, 400)))).toEqual({
      kind: "invalid",
      errors: { email: "invalid", message: "tooShort" },
    });
  });
});
