"use client";

import { usePathname } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { routing, type Locale } from "@/i18n/routing";
import { cn } from "@/lib/cn";
import { useActiveSection } from "./ActiveSection";

/** Replaces the leading locale segment: "/az/styleguide" → "/en/styleguide". */
export function localizedPath(pathname: string, target: Locale): string {
  const segments = pathname.split("/");
  if ((routing.locales as readonly string[]).includes(segments[1] ?? "")) {
    segments[1] = target;
    return segments.join("/") || `/${target}`;
  }
  return `/${target}${pathname === "/" ? "" : pathname}`;
}

/**
 * AZ | EN switch, always visible (also on mobile without opening the menu). The other language is a real link
 * (works without JS); it carries the current section hash so the visitor stays where they were.
 */
export function LanguageSwitcher({ className, label }: {
  className?: string;
  /** Landmark name; pages with two switchers (header and footer) give each a distinct one. */
  label?: string;
}) {
  const locale = useLocale() as Locale;
  const pathname = usePathname() ?? `/${locale}`;
  const active = useActiveSection();
  const t = useTranslations();

  // Render uses only the tracked section (identical on server and client — no hydration mismatch);
  // the click handler may also fall back to the live URL hash, e.g. right after following an anchor link.
  const renderedHash = active && active !== "home" ? `#${active}` : "";
  const clickHash = () => renderedHash || (active === "home" ? "" : window.location.hash);

  return (
    <nav aria-label={label ?? t("a11y.languageSwitcher")} className={className}>
      <ul className="flex items-center rounded-full border border-line p-0.5 text-[0.8125rem] font-semibold tracking-wide">
        {routing.locales.map((code) => {
          const current = code === locale;
          const name = t(`language.${code}`);
          const short = t(code === "az" ? "language.azShort" : "language.enShort");
          const itemClasses = "grid min-h-11 min-w-11 place-items-center rounded-full px-2.5";
          return (
            <li key={code}>
              {current ? (
                <span aria-current="true" className={cn(itemClasses, "bg-accent-soft text-on-accent-soft")}>
                  <span aria-hidden="true">{short}</span>
                  <span className="sr-only">{t("a11y.currentLanguage", { language: name })}</span>
                </span>
              ) : (
                <a
                  href={localizedPath(pathname, code) + renderedHash}
                  hrefLang={code}
                  onClick={(event) => {
                    // The hash may have changed since render (scrolling); use the freshest value.
                    event.currentTarget.href = localizedPath(pathname, code) + clickHash();
                  }}
                  className={cn(itemClasses, "text-fg-muted transition-colors hover:text-fg")}
                >
                  <span aria-hidden="true">{short}</span>
                  {/* The phrase is in the page language; hrefLang already tells assistive tech the target language. */}
                  <span className="sr-only">{t("a11y.switchLanguage", { language: name })}</span>
                </a>
              )}
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
