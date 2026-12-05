import type { FireflyExpression } from "./Firefly";

/**
 * Lets any client component ask the global guide to react to something that happened (a track opened, a message
 * sent). The guide shows each such line at most once per session, so repeated actions never become repetitive.
 */
export const MASCOT_SAY_EVENT = "devtech:mascot-say";

export interface MascotSayDetail {
  key: string;
  mood?: FireflyExpression;
}

export function mascotSay(key: string, mood?: FireflyExpression) {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent<MascotSayDetail>(MASCOT_SAY_EVENT, { detail: { key, mood } }));
}
