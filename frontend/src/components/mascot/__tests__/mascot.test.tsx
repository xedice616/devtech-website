import { act, fireEvent, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { renderIntl } from "@/test/render";
import { expectNoAxeViolations } from "@/test/axe";
import { Firefly } from "../Firefly";
import { MascotGuide } from "../MascotGuide";
import { bubbleSide, dockFor, followOffset, lookVector, mascotContext } from "../mascot-logic";

describe("mascot logic", () => {
  it("derives the context from the route scene and the active section", () => {
    expect(mascotContext("home", null)).toBe("home");
    expect(mascotContext("home", "faq")).toBe("faq");
    expect(mascotContext("notFound", "faq")).toBe("notFound");
    expect(mascotContext("styleguide", null)).toBe("styleguide");
  });

  it("docks in the right margin, travelling vertically per section, and bottom-right on phones", () => {
    const team = dockFor("team", 1440, 900);
    const paths = dockFor("paths", 1440, 900);
    expect(team.x).toBe(paths.x);
    expect(team.y).not.toBe(paths.y);
    expect(team.x + team.size / 2).toBeLessThanOrEqual(1440);
    const phone = dockFor("team", 375, 812);
    expect(phone.size).toBeLessThan(team.size);
    expect(phone.y + phone.size / 2).toBeLessThanOrEqual(812);
    expect(phone.y).toBeGreaterThan(812 * 0.8);
    // Tablets have no free margin either: bottom-right corner, same for every section.
    const tablet = dockFor("team", 768, 1024);
    expect(tablet.y).toBe(dockFor("paths", 768, 1024).y);
    expect(tablet.y + tablet.size / 2).toBeLessThanOrEqual(1024);
    expect(tablet.y).toBeGreaterThan(1024 * 0.85);
  });

  it("never docks under the sticky header", () => {
    expect(dockFor("projects", 1440, 400).y - dockFor("projects", 1440, 400).size / 2).toBeGreaterThanOrEqual(120);
  });

  it("opens the bubble towards free space", () => {
    expect(bubbleSide(1300, 1440)).toBe("left");
    expect(bubbleSide(100, 1440)).toBe("right");
    expect(bubbleSide(720, 1440)).toBe("below");
  });

  it("follows the cursor only a little, and looks at it within the eye", () => {
    expect(followOffset(5000, -5000, 26)).toEqual({ x: 26, y: -26 });
    expect(followOffset(100, 0, 26).x).toBeCloseTo(7);
    const look = lookVector(1000, 0, 4.5);
    expect(look.x).toBeCloseTo(4.5);
    expect(lookVector(0, 0, 4.5)).toEqual({ x: 0, y: 0 });
  });
});

describe("Firefly", () => {
  it("is decorative and renders the requested expression", () => {
    const { container } = renderIntl(<Firefly expression="curious" />);
    const svg = container.querySelector("svg");
    expect(svg).toHaveAttribute("aria-hidden", "true");
    expect(svg).toHaveAttribute("data-expression", "curious");
    expect(svg?.querySelectorAll(".firefly__wing")).toHaveLength(4);
    expect(svg?.querySelectorAll(".firefly__lid")).toHaveLength(2);
  });

  it("uses unique gradient ids per instance", () => {
    const { container } = renderIntl(
      <>
        <Firefly />
        <Firefly />
      </>,
    );
    const ids = Array.from(container.querySelectorAll("radialGradient, linearGradient")).map((g) => g.id);
    expect(new Set(ids).size).toBe(ids.length);
  });
});

describe("MascotGuide", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    sessionStorage.clear();
    localStorage.clear();
    window.matchMedia = vi.fn().mockImplementation((query: string) => ({
      matches: false,
      media: query,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    }));
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it("greets once per context, and the tip can be closed with a labelled button", () => {
    renderIntl(<MascotGuide scene="notFound" />, { locale: "en" });
    act(() => vi.advanceTimersByTime(600));
    expect(screen.getByText(/This page got lost in the dark/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Close tip" }));
    expect(screen.queryByText(/This page got lost in the dark/)).not.toBeInTheDocument();
    expect(JSON.parse(sessionStorage.getItem("devtech-guide-seen") ?? "[]")).toContain("notFound");
  });

  it("does not greet again in the same session", () => {
    sessionStorage.setItem("devtech-guide-seen", JSON.stringify(["notFound"]));
    renderIntl(<MascotGuide scene="notFound" />, { locale: "en" });
    act(() => vi.advanceTimersByTime(3000));
    expect(screen.queryByText(/This page got lost in the dark/)).not.toBeInTheDocument();
  });

  it("stays quiet after the visitor closed two tips, until they click the firefly", () => {
    localStorage.setItem("devtech-guide-quiet", "1");
    renderIntl(<MascotGuide scene="styleguide" />, { locale: "en" });
    act(() => vi.advanceTimersByTime(3000));
    expect(screen.queryByText(/design system/)).not.toBeInTheDocument();
    const firefly = screen.getByRole("button", { name: "Show the guide's tip" });
    expect(firefly).toHaveAttribute("aria-pressed", "false");
    fireEvent.click(firefly);
    expect(screen.getByText(/Every piece of our design system/)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Hide the guide's tip" })).toHaveAttribute("aria-pressed", "true");
  });

  it("reacts to marked elements with an expression and a line", () => {
    sessionStorage.setItem("devtech-guide-seen", JSON.stringify(["styleguide"]));
    const { container } = renderIntl(
      <>
        <a href="#paths" data-mascot-react="excited" data-mascot-say="cta">
          Go
        </a>
        <MascotGuide scene="styleguide" />
      </>,
      { locale: "en" },
    );
    fireEvent.pointerOver(screen.getByRole("link", { name: "Go" }));
    expect(container.querySelector(".firefly")).toHaveAttribute("data-expression", "excited");
    expect(screen.getByText("That way! The paths are over there.")).toBeInTheDocument();
    fireEvent.pointerOut(screen.getByRole("link", { name: "Go" }));
    expect(container.querySelector(".firefly")).toHaveAttribute("data-expression", "happy");
  });

  it("has no axe violations with a tip open", async () => {
    vi.useRealTimers();
    const { container } = renderIntl(<MascotGuide scene="styleguide" />, { locale: "az" });
    fireEvent.click(screen.getByRole("button", { name: "Bələdçinin ipucunu göstər" }));
    await expectNoAxeViolations(container);
  });
});
