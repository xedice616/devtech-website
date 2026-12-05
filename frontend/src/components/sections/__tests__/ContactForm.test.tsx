import { act, fireEvent, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { renderIntl } from "@/test/render";
import { expectNoAxeViolations } from "@/test/axe";
import { ContactForm } from "../ContactForm";

/**
 * ContactForm against a stubbed `fetch`: what is sent to `POST /api/v1/contact` and how every backend answer
 * (202 / 400 / 429 / 5xx / network) is shown. The real browser → Next.js → Spring Boot → PostgreSQL round trip is
 * verified separately (see docs/ARCHITECTURE.md §18, Phase 6 notes).
 */

type FetchMock = ReturnType<typeof vi.fn<typeof fetch>>;

function reply(status: number, body?: unknown) {
  return new Response(body === undefined ? null : JSON.stringify(body), {
    status,
    headers: body === undefined ? {} : { "Content-Type": "application/problem+json" },
  });
}

function fill(values: Partial<Record<"fullName" | "email" | "subject" | "message", string>>) {
  // By field name, so the same helper works on the AZ and EN forms.
  for (const [field, value] of Object.entries(values)) {
    const input = document.querySelector<HTMLInputElement | HTMLTextAreaElement>(`form [name="${field}"]`);
    if (!input) throw new Error(`No field ${field}`);
    fireEvent.change(input, { target: { value } });
  }
}

const VALID = { fullName: "  Aysel Məmmədova ", email: "aysel@example.com", subject: "Backend track", message: "Salam! Bir sualım var." };

describe("ContactForm", () => {
  let fetchMock: FetchMock;

  beforeEach(() => {
    fetchMock = vi.fn<typeof fetch>();
    vi.stubGlobal("fetch", fetchMock);
  });
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  const submit = () => fireEvent.click(screen.getByRole("button", { name: /Send message/ }));

  it("validates on the client first and never calls the API with empty fields", () => {
    renderIntl(<ContactForm />, { locale: "en" });
    submit();

    expect(fetchMock).not.toHaveBeenCalled();
    expect(screen.getAllByText("Please fill in this field.")).toHaveLength(4);
    expect(screen.getByLabelText(/Full name/)).toHaveFocus();
    expect(screen.getByRole("status")).toHaveTextContent("The form has 4 errors.");
  });

  it("sends the normalised message with the page language, shows the loading state, then success", async () => {
    let resolve: (response: Response) => void = () => {};
    fetchMock.mockReturnValue(new Promise((r) => (resolve = r)));
    renderIntl(<ContactForm />, { locale: "en" });
    fill(VALID);
    submit();

    const button = screen.getByRole("button", { name: /Sending/ });
    expect(button).toBeDisabled();
    expect(button).toHaveAttribute("aria-busy", "true");
    expect(screen.getByLabelText(/Full name/)).toHaveAttribute("readonly");

    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [url, init] = fetchMock.mock.calls[0]!;
    expect(url).toBe("/api/v1/contact");
    expect(init?.method).toBe("POST");
    expect(JSON.parse(String(init?.body))).toEqual({
      fullName: "Aysel Məmmədova",
      email: "aysel@example.com",
      subject: "Backend track",
      message: "Salam! Bir sualım var.",
      locale: "en",
      website: "",
    });

    await act(async () => resolve(reply(202)));
    const heading = await screen.findByRole("heading", { name: "Thank you!" });
    expect(heading).toHaveFocus();
    expect(screen.queryByRole("button", { name: /Send message/ })).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Send another message" }));
    expect(screen.getByLabelText(/Full name/)).toHaveValue("");
  });

  it("sends locale az from the Azerbaijani page", async () => {
    fetchMock.mockResolvedValue(reply(202));
    renderIntl(<ContactForm />, { locale: "az" });
    fill(VALID);
    fireEvent.click(screen.getByRole("button", { name: /Mesajı göndər/ }));

    await waitFor(() => expect(fetchMock).toHaveBeenCalled());
    expect(JSON.parse(String(fetchMock.mock.calls[0]![1]?.body)).locale).toBe("az");
  });

  it("shows server validation codes on the right fields and keeps the input", async () => {
    fetchMock.mockResolvedValue(
      reply(400, {
        type: "urn:devtech:problem:validation",
        status: 400,
        errors: [
          { field: "email", code: "email.invalid" },
          { field: "subject", code: "subject.tooLong" },
        ],
      }),
    );
    renderIntl(<ContactForm />, { locale: "en" });
    fill(VALID);
    submit();

    expect(await screen.findByText("Enter a valid email address.")).toBeInTheDocument();
    expect(screen.getByText("Must be at most 150 characters.")).toBeInTheDocument();
    expect(screen.getByLabelText(/Email/)).toHaveFocus();
    expect(screen.getByLabelText(/Message/)).toHaveValue(VALID.message);
    expect(screen.getByRole("status")).toHaveTextContent("The form has 2 errors.");
  });

  it("explains the rate limit", async () => {
    fetchMock.mockResolvedValue(reply(429, { type: "urn:devtech:problem:rate-limited", status: 429 }));
    renderIntl(<ContactForm />, { locale: "en" });
    fill(VALID);
    submit();

    expect(await screen.findByText("Too many messages. Please try again later.")).toBeInTheDocument();
    expect(screen.getByLabelText(/Subject/)).toHaveValue(VALID.subject);
  });

  it.each([
    ["a server error", () => Promise.resolve(reply(500, { status: 500 }))],
    ["a network error", () => Promise.reject(new TypeError("Failed to fetch"))],
  ])("never pretends success after %s, and keeps the input", async (_label, answer) => {
    fetchMock.mockImplementation(answer);
    renderIntl(<ContactForm />, { locale: "en" });
    fill(VALID);
    submit();

    expect(await screen.findByText(/Something went wrong and your message wasn't sent/)).toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "Thank you!" })).not.toBeInTheDocument();
    expect(screen.getByLabelText(/Full name/)).toHaveValue(VALID.fullName);
    expect(screen.getByRole("button", { name: /Send message/ })).toBeEnabled();
  });

  it("has no axe violations with errors shown", async () => {
    const { container } = renderIntl(<ContactForm />, { locale: "az" });
    fireEvent.click(screen.getByRole("button", { name: /Mesajı göndər/ }));
    await expectNoAxeViolations(container);
  });
});
