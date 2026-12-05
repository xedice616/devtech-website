import type { ElementType, ReactNode } from "react";
import { cn } from "@/lib/cn";

const WIDTHS = {
  content: "max-w-(--container-content)",
  prose: "max-w-(--container-prose)",
  narrow: "max-w-(--container-narrow)",
} as const;

/** Centred page column with responsive gutters. */
export function Container({
  as: Tag = "div",
  width = "content",
  className,
  children,
}: {
  as?: ElementType;
  width?: keyof typeof WIDTHS;
  className?: string;
  children: ReactNode;
}) {
  return <Tag className={cn("mx-auto w-full px-(--spacing-gutter)", WIDTHS[width], className)}>{children}</Tag>;
}
