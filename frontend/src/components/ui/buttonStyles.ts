import { cn } from "@/lib/cn";

export type ButtonVariant = "primary" | "secondary" | "ghost";
export type ButtonSize = "md" | "lg";

const VARIANTS: Record<ButtonVariant, string> = {
  primary: "bg-primary text-on-primary shadow-sm hover:bg-primary-hover",
  secondary: "border border-line-strong bg-transparent text-fg hover:bg-surface-muted",
  ghost: "bg-transparent text-fg hover:bg-surface-muted",
};

// Both sizes meet the 44×44px touch-target rule (UX-WIREFRAMES §14.3).
const SIZES: Record<ButtonSize, string> = {
  md: "min-h-11 px-5 text-[0.9375rem] gap-2",
  lg: "min-h-13 px-7 text-base gap-2.5",
};

export interface ButtonStyleOptions {
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
  className?: string;
}

/** Button classes, shared by <button> and link-styled-as-button (<a>, next-intl <Link>). */
export function buttonClasses({ variant = "primary", size = "md", fullWidth, className }: ButtonStyleOptions = {}) {
  return cn(
    "inline-flex items-center justify-center rounded-full font-semibold tracking-[-0.005em] whitespace-nowrap",
    "transition-[background-color,color,box-shadow,transform] duration-(--duration-fast) ease-(--ease-out-soft)",
    "active:translate-y-px disabled:pointer-events-none disabled:opacity-55 aria-busy:cursor-progress",
    VARIANTS[variant],
    SIZES[size],
    fullWidth && "w-full",
    className,
  );
}
