/**
 * The single source of truth for the ten landing-page sections: order, anchor ids and navigation placement
 * (INFORMATION-ARCHITECTURE §3). Anchors are language-independent. Labels live in messages under `nav.<id>`.
 */
export const SECTIONS = [
  { id: "home", inHeader: false },
  { id: "about", inHeader: true },
  { id: "paths", inHeader: true },
  { id: "team", inHeader: true },
  { id: "mentors", inHeader: true },
  { id: "projects", inHeader: true },
  { id: "stories", inHeader: true },
  { id: "partners", inHeader: false }, // reachable by scroll, mobile menu and footer
  { id: "faq", inHeader: true },
  { id: "contact", inHeader: false }, // header shows it as the Contact button instead
] as const;

export type SectionId = (typeof SECTIONS)[number]["id"];

export const SECTION_IDS: readonly SectionId[] = SECTIONS.map((s) => s.id);
export const HEADER_SECTIONS = SECTIONS.filter((s) => s.inHeader);
export const FOOTER_SECTIONS = SECTIONS.filter((s) => s.id !== "home" && s.id !== "contact");

export function isSectionId(value: string): value is SectionId {
  return (SECTION_IDS as readonly string[]).includes(value);
}
