import type { ElementType, ReactNode } from "react";
import { cn } from "@/lib/cn";

/**
 * Base card surface. `interactive` adds hover elevation for cards that contain a primary action
 * (the action itself must be a real button/link — the card is not clickable as a whole).
 */
export function Card({
  as: Tag = "article",
  interactive = false,
  className,
  children,
}: {
  as?: ElementType;
  interactive?: boolean;
  className?: string;
  children: ReactNode;
}) {
  return (
    <Tag
      className={cn(
        "relative flex flex-col overflow-hidden rounded-xl border border-line bg-surface text-fg shadow-xs",
        interactive &&
          "transition-[box-shadow,transform,border-color] duration-(--duration-base) ease-(--ease-out-soft) hover:-translate-y-0.5 hover:shadow-md focus-within:shadow-md",
        className,
      )}
    >
      {children}
    </Tag>
  );
}

/**
 * Fixed-ratio media slot (prevents layout shift). Without an image it shows a quiet brand pattern instead of
 * a stock photo — no invented imagery.
 */
export function CardMedia({ ratio = "16/9", children }: { ratio?: "16/9" | "1/1" | "4/3"; children?: ReactNode }) {
  return (
    <div
      className={cn(
        "relative overflow-hidden bg-accent-soft",
        ratio === "16/9" && "aspect-video",
        ratio === "1/1" && "aspect-square",
        ratio === "4/3" && "aspect-[4/3]",
      )}
    >
      {children ?? (
        <div
          aria-hidden="true"
          className="absolute inset-0 opacity-70 [background-image:radial-gradient(circle_at_1px_1px,var(--line-strong)_1px,transparent_0)] [background-size:18px_18px] [mask-image:linear-gradient(135deg,black,transparent_75%)]"
        />
      )}
    </div>
  );
}

export function CardBody({ className, children }: { className?: string; children: ReactNode }) {
  return <div className={cn("flex flex-1 flex-col gap-3 p-6", className)}>{children}</div>;
}

export function CardTitle({ as: Tag = "h3", className, children }: { as?: ElementType; className?: string; children: ReactNode }) {
  return <Tag className={cn("font-display text-h3 font-medium", className)}>{children}</Tag>;
}

export function CardFooter({ className, children }: { className?: string; children: ReactNode }) {
  return <div className={cn("mt-auto flex flex-wrap items-center gap-3 border-t border-line px-6 py-4", className)}>{children}</div>;
}
