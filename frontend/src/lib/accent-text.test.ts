import { describe, expect, it } from "vitest";
import { splitAccentWords, stripAccent } from "./accent-text";

const text = (words: ReturnType<typeof splitAccentWords>) => words.map((w) => w.map((p) => p.text).join(""));

describe("accent-text", () => {
  it("stripAccent removes only the markers", () => {
    expect(stripAccent("Build your path in tech, <accent>together</accent>.")).toBe("Build your path in tech, together.");
    expect(stripAccent("no markers")).toBe("no markers");
  });

  it("splits on whitespace and keeps punctuation attached to an accented word", () => {
    const words = splitAccentWords("Build your path in tech, <accent>together</accent>.");
    expect(text(words)).toEqual(["Build", "your", "path", "in", "tech,", "together."]);
    expect(words.at(-1)).toEqual([
      { text: "together", accent: true },
      { text: ".", accent: false },
    ]);
    expect(words.slice(0, -1).every((w) => w.every((p) => !p.accent))).toBe(true);
  });

  it("marks every word of a multi-word accent and handles an accent mid-sentence", () => {
    const words = splitAccentWords("Texnologiyada öz yolunu <accent>birlikdə</accent> qur.");
    expect(text(words)).toEqual(["Texnologiyada", "öz", "yolunu", "birlikdə", "qur."]);
    expect(words[3]).toEqual([{ text: "birlikdə", accent: true }]);
    expect(splitAccentWords("<accent>a b</accent> c").map((w) => w[0]?.accent)).toEqual([true, true, false]);
  });

  it("joined words reproduce the plain text", () => {
    const message = "  One <accent>two</accent>,  three ";
    expect(text(splitAccentWords(message)).join(" ")).toBe(stripAccent(message).trim().replace(/\s+/g, " "));
  });
});
