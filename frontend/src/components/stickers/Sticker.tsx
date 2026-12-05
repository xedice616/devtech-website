import type { CSSProperties, ReactNode } from "react";
import { cn } from "@/lib/cn";

/**
 * DevTech sticker language — small hand-drawn marks that annotate the interface like notes in a sketchbook.
 * One system, not random decoration:
 * - line art only, round caps, a slightly uneven hand (2px at 24px), drawn on a 32×32 grid;
 * - three tones: lime (light / discovery), mint (brand), ink (on light surfaces);
 * - the sparkle is the logo's four-point star;
 * - stickers are decorative (aria-hidden) and never carry information on their own.
 */

export type StickerName = "sparkle" | "arrow" | "loop" | "code" | "cursor" | "rays" | "question" | "underline";

const PATHS: Record<StickerName, ReactNode> = {
  sparkle: <path d="M16 3c.9 6.6 5.4 11.4 12.6 13-7.2 1.6-11.7 6.4-12.6 13-.9-6.6-5.4-11.4-12.6-13C10.6 14.4 15.1 9.6 16 3z" fill="currentColor" stroke="none" />,
  arrow: (
    <>
      <path d="M4 25c5.2-1.3 9.8-4.6 13.1-9.4 2.3-3.4 3.7-6.9 4.6-10.4" />
      <path d="M16.6 7.4 21.8 4.6l2.7 5.6" />
    </>
  ),
  loop: (
    <>
      <path d="M3.5 22.5c4.5.4 8.9-1.7 10.6-5.6 1.4-3.3-.4-6.6-3.3-6.3-3 .3-3.6 4.1-1.4 6.6 3.2 3.6 9.8 3.6 15.5-1.9" />
      <path d="M21.4 12.4l4.1 2.9-3.2 3.8" />
    </>
  ),
  code: (
    <>
      <path d="M10.5 9.5 4.6 16.2l6.2 6.4" />
      <path d="M21.6 9.4l5.8 6.9-6.2 6.2" />
      <path d="M18.2 6.6 13.6 25.4" />
    </>
  ),
  cursor: <path d="M7 4.6 24.4 15l-7.6 1.9-3.9 7.5L7 4.6z" strokeLinejoin="round" />,
  rays: (
    <>
      <path d="M16 3.5v6" />
      <path d="M26.3 8.2 22 12.1" />
      <path d="M28.6 18.9l-5.7-.5" />
      <path d="M5.7 8.4 9.9 12" />
      <path d="M3.4 19.1l5.8-.7" />
    </>
  ),
  question: (
    <>
      <path d="M10.6 11.4c.2-3.8 2.9-6.3 6.3-6 3.5.3 5.8 3 5.1 6.1-.6 2.7-3.6 3.6-5 5.8-.7 1.1-.8 2.4-.7 3.8" />
      <path d="M16.3 26.2h.2" strokeWidth="3.2" />
    </>
  ),
  underline: <path d="M3 18.5c6.2-2.2 12.7-2.8 19.1-1.6 2.4.4 4.6 1.1 6.6 2.1" />,
};

export type StickerTone = "lime" | "mint" | "ink" | "cream";

export function Sticker({
  name,
  tone = "mint",
  className,
  style,
}: {
  name: StickerName;
  tone?: StickerTone;
  className?: string;
  style?: CSSProperties;
}) {
  return (
    <svg
      viewBox="0 0 32 32"
      className={cn("sticker", className)}
      data-tone={tone}
      style={style}
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      aria-hidden="true"
      focusable="false"
    >
      {PATHS[name]}
    </svg>
  );
}

/** A handwritten-style label (Fraunces italic) with a slight tilt — used for annotations like "your little guide". */
export function StickerNote({ children, className, style }: { children: ReactNode; className?: string; style?: CSSProperties }) {
  return (
    <span className={cn("sticker-note", className)} style={style} aria-hidden="true">
      {children}
    </span>
  );
}
