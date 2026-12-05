/**
 * Reads colour tokens from src/styles/tokens.css (the single source of truth) and computes WCAG contrast.
 * Used by the style guide (to display swatches and ratios) and by tokens.test.ts (to enforce AA).
 */

export type TokenMap = Record<string, string>;

/** Collects `--name: value;` declarations from a CSS block selected by a regex on its selector. */
function declarations(css: string, blockSelector: RegExp): TokenMap {
  const map: TokenMap = {};
  const blockRe = /([^{}]+)\{([^{}]*)\}/g;
  for (const [, selector = "", body = ""] of css.matchAll(blockRe)) {
    if (!blockSelector.test(selector.trim())) continue;
    for (const [, name = "", value = ""] of body.matchAll(/--([\w-]+)\s*:\s*([^;]+);/g)) {
      map[name] = value.trim();
    }
  }
  return map;
}

export function parseTokens(css: string) {
  const withoutComments = css.replace(/\/\*[\s\S]*?\*\//g, "");
  const palette = Object.fromEntries(
    Object.entries(declarations(withoutComments, /^@theme$/)).filter(([name, value]) => name.startsWith("color-") && value.startsWith("#")),
  );
  const light = declarations(withoutComments, /^:root,\s*\.surface-light$/);
  const dark = declarations(withoutComments, /^\.surface-dark$/);
  return { palette, light, dark };
}

/** Resolves `var(--color-x)` against the palette; returns a #rrggbb hex or null (e.g. rgba lines). */
export function resolveColor(value: string | undefined, palette: TokenMap): string | null {
  if (!value) return null;
  const ref = /^var\(--([\w-]+)\)$/.exec(value);
  const resolved = ref ? palette[ref[1] ?? ""] : value;
  return resolved && /^#[0-9a-f]{6}$/i.test(resolved) ? resolved.toLowerCase() : null;
}

function channel(c: number): number {
  const s = c / 255;
  return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
}

export function relativeLuminance(hex: string): number {
  const n = Number.parseInt(hex.slice(1), 16);
  return 0.2126 * channel((n >> 16) & 255) + 0.7152 * channel((n >> 8) & 255) + 0.0722 * channel(n & 255);
}

/** WCAG 2.x contrast ratio, 1–21. */
export function contrastRatio(a: string, b: string): number {
  const [hi, lo] = [relativeLuminance(a), relativeLuminance(b)].sort((x, y) => y - x) as [number, number];
  return (hi + 0.05) / (lo + 0.05);
}

/** Text/background role pairs every surface must satisfy, with the WCAG AA minimum for each. */
export const CONTRAST_PAIRS: { fg: string; bg: string; min: number; note: string }[] = [
  { fg: "fg", bg: "canvas", min: 4.5, note: "body text" },
  { fg: "fg", bg: "canvas-subtle", min: 4.5, note: "body text on subtle sections" },
  { fg: "fg", bg: "surface", min: 4.5, note: "text on cards" },
  { fg: "fg-muted", bg: "canvas", min: 4.5, note: "secondary text" },
  { fg: "fg-muted", bg: "canvas-subtle", min: 4.5, note: "secondary text on subtle sections" },
  { fg: "fg-muted", bg: "surface", min: 4.5, note: "secondary text on cards" },
  { fg: "fg-subtle", bg: "canvas", min: 4.5, note: "meta text, placeholders" },
  { fg: "fg-subtle", bg: "surface", min: 4.5, note: "meta text on cards" },
  { fg: "on-primary", bg: "primary", min: 4.5, note: "primary button label" },
  { fg: "on-primary", bg: "primary-hover", min: 4.5, note: "primary button label (hover)" },
  { fg: "accent", bg: "canvas", min: 4.5, note: "links, active navigation" },
  { fg: "accent", bg: "surface", min: 4.5, note: "links on cards" },
  { fg: "on-accent-soft", bg: "accent-soft", min: 4.5, note: "brand badge" },
  { fg: "danger", bg: "canvas", min: 4.5, note: "error text" },
  { fg: "danger", bg: "surface", min: 4.5, note: "field error text" },
  { fg: "danger", bg: "danger-soft", min: 4.5, note: "error alert" },
  { fg: "line-strong", bg: "surface", min: 3, note: "form-control border (WCAG 1.4.11)" },
  { fg: "focus", bg: "canvas", min: 3, note: "focus indicator (WCAG 1.4.11)" },
  { fg: "focus", bg: "surface", min: 3, note: "focus indicator on cards" },
];
