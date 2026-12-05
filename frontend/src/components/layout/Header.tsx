"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { buttonClasses } from "@/components/ui/buttonStyles";
import { HEADER_SECTIONS } from "@/config/sections";
import { cn } from "@/lib/cn";
import { useActiveSection } from "./ActiveSection";
import { LanguageSwitcher } from "./LanguageSwitcher";
import { Logo } from "./Logo";
import { MobileMenu } from "./MobileMenu";

/**
 * Sticky header on the dark brand surface (the logo's own background colour).
 * ≥ lg: logo · 7 section links with active indicator · AZ|EN · Contact button.
 * < lg: logo · AZ|EN · menu button (UX-WIREFRAMES §2, §14.2).
 * `sectionLinks=false` (style guide, 404) links back to the home page instead of in-page anchors.
 */
export function Header({ homeHref, sectionLinks = true }: { homeHref: string; sectionLinks?: boolean }) {
  const t = useTranslations();
  const active = useActiveSection();
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const anchor = (id: string) => (sectionLinks ? `#${id}` : `${homeHref}#${id}`);

  return (
    <header
      className={cn(
        "surface-dark sticky top-0 z-50 border-b transition-[border-color,box-shadow] duration-(--duration-base)",
        scrolled ? "border-line shadow-[0_8px_24px_-12px_rgb(0_0_0/0.5)]" : "border-transparent",
      )}
    >
      <div className="mx-auto flex h-(--header-h) w-full max-w-(--container-content) items-center gap-4 px-(--spacing-gutter) xl:gap-6">
        <a href={sectionLinks ? "#home" : homeHref} className="shrink-0 rounded-full">
          <Logo size={48} alt={t("a11y.homeLink")} priority className="size-11 lg:size-12" />
        </a>

        <nav aria-label={t("a11y.mainNavigation")} className="hidden flex-1 justify-center lg:flex">
          <ul className="flex items-center gap-0.5 xl:gap-1.5">
            {HEADER_SECTIONS.map((section) => {
              const isActive = sectionLinks && active === section.id;
              return (
                <li key={section.id}>
                  <a
                    href={anchor(section.id)}
                    aria-current={isActive ? "true" : undefined}
                    className={cn(
                      "relative inline-flex min-h-11 items-center whitespace-nowrap rounded-full px-2.5 text-sm font-medium transition-colors xl:px-3 xl:text-[0.9375rem]",
                      "after:absolute after:inset-x-2.5 xl:after:inset-x-3 after:bottom-1.5 after:h-0.5 after:origin-left after:rounded-full after:bg-accent after:transition-transform after:duration-(--duration-base)",
                      isActive ? "text-fg after:scale-x-100" : "text-fg-muted after:scale-x-0 hover:text-fg",
                    )}
                  >
                    {t(`navShort.${section.id}`)}
                  </a>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="ml-auto flex items-center gap-3 lg:ml-0">
          <LanguageSwitcher />
          {/* Visibility on a wrapper: `hidden` on the link itself would conflict with the button's `inline-flex`. */}
          <div className="hidden lg:block">
            <a href={anchor("contact")} className={buttonClasses({ variant: "primary" })}>
              {t("header.contactCta")}
            </a>
          </div>
          <div className="lg:hidden">
            <MobileMenu homeHref={homeHref} />
          </div>
        </div>
      </div>
    </header>
  );
}
