/**
 * Messages may mark one emphasised phrase with <accent>…</accent> (word order differs between AZ and EN, so the
 * emphasis cannot be a separate key). These helpers turn such a string into plain text and into words for the
 * staggered headline animation. A word is a run of non-space characters and may mix accented and plain parts,
 * e.g. "<accent>together</accent>." → one word: ["together"(accent), "."(plain)].
 */
export interface WordPart {
  text: string;
  accent: boolean;
}

export type AccentWord = WordPart[];

const ACCENT = /<accent>([\s\S]*?)<\/accent>/g;

export function stripAccent(message: string): string {
  return message.replace(ACCENT, "$1");
}

export function splitAccentWords(message: string): AccentWord[] {
  // 1. Segments with their accent flag.
  const segments: WordPart[] = [];
  let last = 0;
  for (const match of message.matchAll(ACCENT)) {
    const index = match.index ?? 0;
    if (index > last) segments.push({ text: message.slice(last, index), accent: false });
    segments.push({ text: match[1] ?? "", accent: true });
    last = index + match[0].length;
  }
  if (last < message.length) segments.push({ text: message.slice(last), accent: false });

  // 2. Words: whitespace ends a word; a segment boundary without whitespace does not.
  const words: AccentWord[] = [];
  let current: AccentWord = [];
  const flush = () => {
    if (current.length) words.push(current);
    current = [];
  };
  for (const { text, accent } of segments) {
    for (const piece of text.split(/(\s+)/)) {
      if (!piece) continue;
      if (/^\s+$/.test(piece)) flush();
      else current.push({ text: piece, accent });
    }
  }
  flush();
  return words;
}
