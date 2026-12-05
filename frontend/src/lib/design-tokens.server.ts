import { readFileSync } from "node:fs";
import { join } from "node:path";
import { parseTokens } from "./design-tokens";

/** Build-time read of tokens.css for the style guide (server components only). */
export function loadTokens() {
  return parseTokens(readFileSync(join(process.cwd(), "src/styles/tokens.css"), "utf8"));
}
