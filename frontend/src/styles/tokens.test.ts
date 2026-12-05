import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { CONTRAST_PAIRS, contrastRatio, parseTokens, resolveColor } from "@/lib/design-tokens";

const tokens = parseTokens(readFileSync(join(process.cwd(), "src/styles/tokens.css"), "utf8"));

describe("design tokens", () => {
  it("defines the brand ramps", () => {
    for (const name of ["forest-950", "forest-700", "mint-400", "cream-50", "ink-900", "red-700"]) {
      expect(tokens.palette[`color-${name}`], name).toMatch(/^#[0-9a-f]{6}$/);
    }
  });

  it("defines every semantic role on both surfaces", () => {
    const roles = new Set(CONTRAST_PAIRS.flatMap((p) => [p.fg, p.bg]));
    for (const role of roles) {
      expect(tokens.light[role], `light --${role}`).toBeDefined();
      expect(tokens.dark[role], `dark --${role}`).toBeDefined();
    }
  });

  describe.each(["light", "dark"] as const)("%s surface meets WCAG AA", (surface) => {
    it.each(CONTRAST_PAIRS)("$fg on $bg ≥ $min ($note)", ({ fg, bg, min }) => {
      const fgHex = resolveColor(tokens[surface][fg], tokens.palette);
      const bgHex = resolveColor(tokens[surface][bg], tokens.palette);
      expect(fgHex, `--${fg}`).not.toBeNull();
      expect(bgHex, `--${bg}`).not.toBeNull();
      expect(contrastRatio(fgHex!, bgHex!)).toBeGreaterThanOrEqual(min);
    });
  });

  it("computes known contrast ratios", () => {
    expect(contrastRatio("#000000", "#ffffff")).toBeCloseTo(21, 5);
    expect(contrastRatio("#777777", "#ffffff")).toBeCloseTo(4.48, 2);
  });
});
