import Image from "next/image";
import { cn } from "@/lib/cn";
import { isExternalImage } from "@/lib/images";

const SIZES = { sm: "size-10 text-sm", md: "size-16 text-lg", lg: "size-24 text-2xl" } as const;
const PIXELS = { sm: 40, md: 64, lg: 96 } as const;

/**
 * Initials from a full name, e.g. "Ad Soyad" → "AS". Works with Azerbaijani letters (Ə, Ş, Ç…); punctuation such as
 * brackets or quotes is skipped ("[Placeholder] Mentor 1" → "P1").
 */
export function initials(name: string): string {
  const parts = name
    .trim()
    .split(/\s+/)
    .map((part) => part.replace(/^[^\p{L}\p{N}]+/u, ""))
    .filter(Boolean);
  const first = parts[0]?.[0] ?? "";
  const last = parts.length > 1 ? (parts[parts.length - 1]?.[0] ?? "") : "";
  return (first + last).toLocaleUpperCase("az");
}

/**
 * Person photo (1:1) or, when no photo is available, initials on a brand tint — never a stock or generated face.
 * The name is announced by the surrounding card, so the avatar itself is decorative.
 */
export function Avatar({ name, src, size = "md", className }: {
  name: string;
  src?: string | null;
  size?: keyof typeof SIZES;
  className?: string;
}) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "relative inline-grid shrink-0 place-items-center overflow-hidden rounded-full bg-accent-soft font-display font-medium text-on-accent-soft",
        SIZES[size],
        className,
      )}
    >
      {src ? (
        <Image src={src} alt="" width={PIXELS[size]} height={PIXELS[size]} unoptimized={isExternalImage(src)} className="size-full object-cover" />
      ) : (
        initials(name)
      )}
    </span>
  );
}
