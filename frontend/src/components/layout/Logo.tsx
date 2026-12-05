import Image from "next/image";
import { cn } from "@/lib/cn";

/**
 * The official DevTech logo (frontend/public/brand/devtech-logo.jpeg), used unmodified. Its near-black
 * background is part of the artwork, so it belongs on dark brand surfaces (header, hero, footer). A circular
 * CSS crop follows the logo's own ring; the file itself is never edited, recoloured or redrawn (ARCHITECTURE §15).
 */
export function Logo({ size = 48, alt, priority = false, className }: {
  size?: number;
  /** Empty string when the logo sits inside a link that already has an accessible name. */
  alt: string;
  priority?: boolean;
  className?: string;
}) {
  return (
    <Image
      src="/brand/devtech-logo.jpeg"
      alt={alt}
      width={size}
      height={size}
      priority={priority}
      sizes={`${size}px`}
      className={cn("rounded-full bg-forest-950 ring-1 ring-white/10", className)}
    />
  );
}
