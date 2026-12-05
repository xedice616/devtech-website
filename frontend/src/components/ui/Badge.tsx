import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

export type BadgeTone = "neutral" | "brand" | "outline";

const TONES: Record<BadgeTone, string> = {
  neutral: "bg-surface-muted text-fg-muted",
  brand: "bg-accent-soft text-on-accent-soft",
  outline: "border border-line text-fg-muted",
};

/** Small label (level, status, category, technology). Always text — colour is never the only signal. */
export function Badge({ tone = "neutral", className, children }: { tone?: BadgeTone; className?: string; children: ReactNode }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[0.8125rem] font-medium leading-5",
        TONES[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}
