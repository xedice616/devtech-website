import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import { Icon, type IconName } from "./Icon";

export type AlertTone = "info" | "success" | "error";

const TONES: Record<AlertTone, { classes: string; icon: IconName }> = {
  info: { classes: "border-line bg-surface-muted text-fg", icon: "info" },
  success: { classes: "border-accent/40 bg-accent-soft text-on-accent-soft", icon: "check" },
  error: { classes: "border-danger/40 bg-danger-soft text-danger", icon: "alert" },
};

/**
 * Inline message. Errors use role="alert" (announced immediately); info/success use role="status" (polite).
 * Render it already in the DOM, or insert it in response to an action, so assistive tech announces it.
 */
export function Alert({ tone = "info", title, className, children }: {
  tone?: AlertTone;
  title?: ReactNode;
  className?: string;
  children?: ReactNode;
}) {
  const { classes, icon } = TONES[tone];
  return (
    <div role={tone === "error" ? "alert" : "status"} className={cn("flex gap-3 rounded-lg border p-4", classes, className)}>
      <Icon name={icon} className="mt-0.5" />
      <div className="flex flex-col gap-1 text-[0.9375rem] leading-relaxed">
        {title && <p className="font-semibold">{title}</p>}
        {children && <div>{children}</div>}
      </div>
    </div>
  );
}
