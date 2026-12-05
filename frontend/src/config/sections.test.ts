import { describe, expect, it } from "vitest";
import { FOOTER_SECTIONS, HEADER_SECTIONS, isSectionId, SECTION_IDS } from "./sections";

describe("sections config", () => {
  it("keeps the approved order and anchors (ARCHITECTURE §5)", () => {
    expect(SECTION_IDS).toEqual(["home", "about", "paths", "team", "mentors", "projects", "stories", "partners", "faq", "contact"]);
  });

  it("header shows the seven approved links (INFORMATION-ARCHITECTURE §3)", () => {
    expect(HEADER_SECTIONS.map((s) => s.id)).toEqual(["about", "paths", "team", "mentors", "projects", "stories", "faq"]);
  });

  it("footer lists every section except home and contact", () => {
    expect(FOOTER_SECTIONS.map((s) => s.id)).toEqual(["about", "paths", "team", "mentors", "projects", "stories", "partners", "faq"]);
  });

  it("recognises section ids", () => {
    expect(isSectionId("faq")).toBe(true);
    expect(isSectionId("admin")).toBe(false);
  });
});
