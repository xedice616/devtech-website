import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import { Icon, type IconName } from "./Icon";

/** Shown when a section has no published items or its data failed to load (INFORMATION-ARCHITECTURE §6). */
export function EmptyState({ icon = "inbox", message, action, className }: {
  icon?: IconName;
  message: ReactNode;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex flex-col items-center gap-4 rounded-xl border border-dashed border-line-strong/50 px-6 py-12 text-center",
        className,
      )}
    >
      <span className="grid size-12 place-items-center rounded-full bg-accent-soft text-on-accent-soft">
        <Icon name={icon} className="size-6" />
      </span>
      <p className="max-w-md text-fg-muted">{message}</p>
      {action}
    </div>
  );
}
