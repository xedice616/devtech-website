import { screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { renderIntl } from "@/test/render";
import { expectNoAxeViolations } from "@/test/axe";
import { Hero } from "../Hero";

// The 3D scene is never loaded in jsdom: these tests cover the server-rendered hero and the fallback path.
vi.mock("../scene/createLightField", () => ({
  createLightField: vi.fn(() => Promise.reject(new Error("not in jsdom"))),
}));

function mockMatchMedia(matches: (query: string) => boolean) {
  window.matchMedia = vi.fn().mockImplementation((query: string) => ({
    matches: matches(query),
    media: query,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
  }));
}

class FakeIntersectionObserver {
  observe() {}
  disconnect() {}
}

afterEach(() => {
  vi.restoreAllMocks();
});

describe("Hero", () => {
  it.each([
    ["az", "Texnologiyada öz yolunu birlikdə qur.", "Yolunu tap", "Bizə yaz"],
    ["en", "Build your path in tech, together.", "Find your path", "Contact us"],
  ] as const)("renders the %s hero with one h1, named by the full sentence", (locale, title, primary, secondary) => {
    mockMatchMedia(() => false);
    vi.stubGlobal("IntersectionObserver", FakeIntersectionObserver);
    const { container } = renderIntl(<Hero />, { locale });
    const section = container.querySelector("section#home");
    expect(section).toHaveAttribute("aria-labelledby", "home-heading");
    expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
    expect(screen.getByRole("heading", { level: 1, name: title })).toBeInTheDocument();
    expect(screen.getByRole("region", { name: title })).toBe(section);
    expect(screen.getByRole("link", { name: primary })).toHaveAttribute("href", "#paths");
    expect(screen.getByRole("link", { name: secondary })).toHaveAttribute("href", "#contact");
  });

  it("keeps decorative layers away from assistive technology", () => {
    mockMatchMedia(() => false);
    vi.stubGlobal("IntersectionObserver", FakeIntersectionObserver);
    const { container } = renderIntl(<Hero />, { locale: "en" });
    expect(container.querySelector(".hero__title > [aria-hidden='true']")).toBeInTheDocument();
    expect(container.querySelector(".hero-title__accent")).toHaveTextContent("together");
    expect(container.querySelector(".hero-scene")).toHaveAttribute("aria-hidden", "true");
    expect(container.querySelector(".hero__stickers")).toHaveAttribute("aria-hidden", "true");
    expect(container.querySelector("[data-mascot-anchor='home'] svg")).toHaveAttribute("aria-hidden", "true");
    expect(container.querySelector(".hero__hint")).toHaveAttribute("aria-hidden", "true");
  });

  it("offers a scroll cue to #about with a descriptive name", () => {
    mockMatchMedia(() => false);
    vi.stubGlobal("IntersectionObserver", FakeIntersectionObserver);
    renderIntl(<Hero />, { locale: "en" });
    expect(screen.getByRole("link", { name: /Go to the next section: About/ })).toHaveAttribute("href", "#about");
  });

  it("shows the static night-sky fallback when WebGL is unavailable (jsdom has none)", () => {
    mockMatchMedia(() => false);
    vi.stubGlobal("IntersectionObserver", FakeIntersectionObserver);
    const { container } = renderIntl(<Hero />);
    const section = container.querySelector("section#home") as HTMLElement;
    expect(section.dataset.scene).toBe("fallback");
    expect(section.dataset.quality).toBe("none");
    expect(section.querySelector(".hero-fallback")).toBeInTheDocument();
    // The firefly is server-rendered at its anchor, so the hero has its character even without the global guide.
    expect(section.querySelector("[data-mascot-anchor='home'] .firefly")).toBeInTheDocument();
  });

  it("does not publish scroll progress under reduced motion", () => {
    mockMatchMedia((q) => q.includes(": reduce"));
    vi.stubGlobal("IntersectionObserver", FakeIntersectionObserver);
    const add = vi.spyOn(window, "addEventListener");
    renderIntl(<Hero />);
    // Only HeroStage registers a passive window scroll listener (jsdom/React register their own, non-passive ones).
    expect(add.mock.calls.filter(([type, , opts]) => type === "scroll" && (opts as AddEventListenerOptions)?.passive)).toHaveLength(0);
  });

  it("listens to scroll passively when motion is allowed", () => {
    mockMatchMedia((q) => q.includes("no-preference"));
    vi.stubGlobal("IntersectionObserver", FakeIntersectionObserver);
    const add = vi.spyOn(window, "addEventListener");
    renderIntl(<Hero />);
    expect(add.mock.calls.find(([type]) => type === "scroll")?.[2]).toEqual({ passive: true });
  });

  it("marks the CTAs for mascot reactions", () => {
    mockMatchMedia(() => false);
    vi.stubGlobal("IntersectionObserver", FakeIntersectionObserver);
    renderIntl(<Hero />, { locale: "en" });
    expect(screen.getByRole("link", { name: "Find your path" })).toHaveAttribute("data-mascot-react", "excited");
    expect(screen.getByRole("link", { name: "Contact us" })).toHaveAttribute("data-mascot-say", "contactCta");
  });

  it("has no axe violations", async () => {
    mockMatchMedia(() => false);
    vi.stubGlobal("IntersectionObserver", FakeIntersectionObserver);
    const { container } = renderIntl(<Hero />);
    await expectNoAxeViolations(container);
  });
});
