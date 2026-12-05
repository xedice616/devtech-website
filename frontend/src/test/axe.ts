import axe from "axe-core";
import { expect } from "vitest";

/**
 * Runs axe-core (WCAG 2.0/2.1 A + AA rules) on a rendered container and fails with a readable list.
 * Colour contrast is excluded here because jsdom does not compute CSS; contrast is enforced on the design
 * tokens instead (src/styles/tokens.test.ts).
 */
export async function expectNoAxeViolations(container: Element) {
  const results = await axe.run(container, {
    runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"] },
    rules: { "color-contrast": { enabled: false } },
  });
  const summary = results.violations.map((v) => `${v.id}: ${v.help} (${v.nodes.map((n) => n.target.join(" ")).join(", ")})`);
  expect(summary).toEqual([]);
}
