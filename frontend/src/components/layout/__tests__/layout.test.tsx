import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it } from "vitest";
import { renderIntl } from "@/test/render";
import { expectNoAxeViolations } from "@/test/axe";
import { Footer } from "../Footer";
import { Header } from "../Header";
import { LanguageSwitcher, localizedPath } from "../LanguageSwitcher";
import { MobileMenu } from "../MobileMenu";

const setPathname = (p: string) => ((globalThis as { __pathname?: string }).__pathname = p);

afterEach(() => {
  setPathname("/az");
  window.history.replaceState(null, "", "/");
});

describe("localizedPath", () => {
  it("swaps the locale segment and keeps the rest", () => {
    expect(localizedPath("/az", "en")).toBe("/en");
    expect(localizedPath("/az/styleguide", "en")).toBe("/en/styleguide");
    expect(localizedPath("/en/", "az")).toBe("/az/");
    expect(localizedPath("/", "en")).toBe("/en");
    expect(localizedPath("/styleguide", "az")).toBe("/az/styleguide");
  });
});

describe("LanguageSwitcher", () => {
  it("marks the current language and links to the other one", () => {
    setPathname("/az");
    renderIntl(<LanguageSwitcher />);
    const nav = screen.getByRole("navigation", { name: "Dil seçimi" });
    expect(within(nav).getByText("Cari dil: Azərbaycan")).toBeInTheDocument();
    const link = within(nav).getByRole("link", { name: "English dilinə keç" });
    expect(link).toHaveAttribute("href", "/en");
    expect(link).toHaveAttribute("hreflang", "en");
    // The accessible name is a phrase in the page language, so the link itself carries no other `lang` (WCAG 3.1.2).
    expect(link).not.toHaveAttribute("lang");
  });

  it("accepts a distinct landmark name for a second switcher on the page", () => {
    setPathname("/az");
    renderIntl(<LanguageSwitcher label="Dil seçimi (səhifənin sonu)" />);
    expect(screen.getByRole("navigation", { name: "Dil seçimi (səhifənin sonu)" })).toBeInTheDocument();
  });

  it("carries the current #section to the other locale on click", async () => {
    setPathname("/en");
    window.history.replaceState(null, "", "/en#team");
    renderIntl(<LanguageSwitcher />, { locale: "en" });
    const link = screen.getByRole("link", { name: "Switch to Azərbaycan" });
    link.addEventListener("click", (event) => event.preventDefault()); // jsdom cannot navigate
    await userEvent.setup().click(link);
    expect(link).toHaveAttribute("href", "/az#team");
  });
});

describe("Header", () => {
  it("landing page: seven in-page links, contact CTA, switcher, menu button", () => {
    renderIntl(<Header homeHref="/az" />);
    const nav = screen.getByRole("navigation", { name: "Əsas naviqasiya" });
    const links = within(nav).getAllByRole("link");
    expect(links.map((a) => a.getAttribute("href"))).toEqual(["#about", "#paths", "#team", "#mentors", "#projects", "#stories", "#faq"]);
    expect(links.map((a) => a.textContent)).toContain("Mentorlar");
    expect(screen.getByRole("link", { name: "Bizə yaz" })).toHaveAttribute("href", "#contact");
    expect(screen.getByRole("link", { name: "DevTech — səhifənin əvvəlinə" })).toHaveAttribute("href", "#home");
    expect(screen.getByRole("button", { name: "Menyunu aç" })).toHaveAttribute("aria-expanded", "false");
  });

  it("other pages: links point back to the landing page", () => {
    renderIntl(<Header homeHref="/en" sectionLinks={false} />, { locale: "en" });
    expect(screen.getByRole("link", { name: "Team" })).toHaveAttribute("href", "/en#team");
    expect(screen.getByRole("link", { name: "DevTech — back to top" })).toHaveAttribute("href", "/en");
  });

  it("has no axe violations", async () => {
    const { container } = renderIntl(<Header homeHref="/az" />);
    await expectNoAxeViolations(container);
  });
});

describe("MobileMenu", () => {
  it("opens a modal with all ten sections and closes when a link is chosen", async () => {
    const user = userEvent.setup();
    renderIntl(<MobileMenu homeHref="/az" />);
    const toggle = screen.getByRole("button", { name: "Menyunu aç" });
    await user.click(toggle);

    const dialog = screen.getByRole("dialog", { name: "Menyu" });
    expect(dialog).toHaveAttribute("open");
    expect(toggle).toHaveAttribute("aria-expanded", "true");
    const sectionLinks = within(within(dialog).getByRole("navigation", { name: "Mobil naviqasiya" })).getAllByRole("link");
    expect(sectionLinks).toHaveLength(10);
    expect(sectionLinks.map((a) => a.getAttribute("href"))[9]).toBe("#contact");

    sectionLinks[3]!.addEventListener("click", (e) => e.preventDefault());
    await user.click(sectionLinks[3]!);
    expect(dialog).not.toHaveAttribute("open");
    expect(toggle).toHaveFocus();
  });

  it("closes with the close button", async () => {
    const user = userEvent.setup();
    renderIntl(<MobileMenu homeHref="/en" />, { locale: "en" });
    await user.click(screen.getByRole("button", { name: "Open menu" }));
    await user.click(screen.getByRole("button", { name: "Close menu" }));
    expect(screen.getByRole("dialog", { hidden: true })).not.toHaveAttribute("open");
  });
});

describe("Footer", () => {
  it("lists eight sections, a contact link and no external channel links", () => {
    renderIntl(<Footer homeHref="/az" />);
    const nav = screen.getByRole("navigation", { name: "Altbilgi naviqasiyası" });
    expect(within(nav).getAllByRole("link")).toHaveLength(8);
    expect(screen.getByRole("link", { name: "Bizə yazın" })).toHaveAttribute("href", "#contact");
    const external = screen.getAllByRole("link").filter((a) => /^https?:/.test(a.getAttribute("href") ?? ""));
    expect(external).toEqual([]);
    expect(screen.getByText(`© ${new Date().getFullYear()} DevTech`)).toBeInTheDocument();
  });

  it("has no axe violations", async () => {
    const { container } = renderIntl(<Footer homeHref="/az" />);
    await expectNoAxeViolations(container);
  });
});
