import type { SectionId } from "@/config/sections";

/** Pure mascot behaviour (unit-tested): which context it is in, where it docks, where its bubble goes. */

export type MascotScene = "home" | "styleguide" | "notFound";
export type MascotContext = SectionId | "styleguide" | "notFound";

export function mascotContext(scene: MascotScene, section: SectionId | null): MascotContext {
  if (scene !== "home") return scene;
  return section ?? "home";
}

/**
 * Docked spot per context, in the page's right margin, at a height that varies by section so the guide visibly
 * travels as the page scrolls. Below 1024px there is no free margin, so it sits bottom-right like a small floating
 * button (and tucks away while a form field is focused — see MascotGuide).
 */
const DOCK_HEIGHT: Record<MascotContext, number> = {
  home: 0.8,
  about: 0.62,
  paths: 0.78,
  team: 0.5,
  mentors: 0.7,
  projects: 0.46,
  stories: 0.74,
  partners: 0.56,
  faq: 0.66,
  contact: 0.52,
  styleguide: 0.84,
  notFound: 0.8,
};

export function dockSize(viewportWidth: number): number {
  if (viewportWidth >= 1024) return 92;
  if (viewportWidth >= 768) return 68;
  return 60;
}

export function dockFor(context: MascotContext, vw: number, vh: number) {
  const size = dockSize(vw);
  const margin = vw >= 1024 ? 28 : vw >= 768 ? 20 : 14;
  const x = vw - margin - size / 2;
  if (vw < 1024) return { x, y: vh - margin - size / 2, size };
  const y = Math.min(vh - margin - size / 2, Math.max(120 + size / 2, vh * DOCK_HEIGHT[context]));
  return { x, y, size };
}

/** The bubble opens towards the free side of the screen. */
export function bubbleSide(x: number, vw: number): "left" | "right" | "below" {
  if (x > vw * 0.6) return "left";
  if (x < vw * 0.4) return "right";
  return "below";
}

/** A small offset towards the cursor (follows it "a little"), capped at `max` px. */
export function followOffset(dx: number, dy: number, max: number) {
  const scale = 0.07;
  const clamp = (v: number) => Math.max(-max, Math.min(max, v * scale));
  return { x: clamp(dx), y: clamp(dy) };
}

/** Pupil offset towards a point, length ≤ `max` (in the drawing's units). */
export function lookVector(dx: number, dy: number, max: number) {
  const length = Math.hypot(dx, dy);
  if (length < 1) return { x: 0, y: 0 };
  const k = Math.min(1, length / 240) * max;
  return { x: (dx / length) * k, y: (dy / length) * k };
}
