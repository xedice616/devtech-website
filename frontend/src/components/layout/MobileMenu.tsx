"use client";

import { useEffect, useRef, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { buttonClasses } from "@/components/ui/buttonStyles";
import { Icon } from "@/components/ui/Icon";
import { SECTIONS } from "@/config/sections";
import { cn } from "@/lib/cn";
import { useActiveSection } from "./ActiveSection";
import { LanguageSwitcher } from "./LanguageSwitcher";
import { Logo } from "./Logo";

/**
 * Full-screen menu below `lg` (UX-WIREFRAMES §2), built on a modal <dialog>: the page behind is inert, focus is
 * trapped inside, Esc closes it and focus returns to the menu button. Picking a link closes the menu first, then
 * the browser scrolls to the anchor.
 */
export function MobileMenu({ homeHref }: { homeHref: string }) {
  const t = useTranslations();
  const locale = useLocale();
  const active = useActiveSection();
  const [open, setOpen] = useState(false);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  const close = () => setOpen(false);

  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={() => setOpen(true)}
        className="grid size-11 place-items-center rounded-full border border-line text-fg transition-colors hover:bg-surface-muted"
      >
        <Icon name="menu" />
        <span className="sr-only">{t("a11y.openMenu")}</span>
      </button>

      <dialog
        ref={dialogRef}
        aria-label={t("a11y.menu")}
        onCancel={(event) => {
          event.preventDefault();
          close();
        }}
        onClose={() => {
          setOpen(false);
          buttonRef.current?.focus();
        }}
        className="surface-dark m-0 h-dvh max-h-none w-full max-w-none bg-canvas p-0 text-fg backdrop:bg-transparent"
        lang={locale}
      >
        <div className="flex h-full flex-col">
          <div className="flex h-(--header-h) items-center justify-between px-(--spacing-gutter)">
            <a href={homeHref} onClick={close} className="rounded-full">
              <Logo size={44} alt={t("a11y.homeLink")} />
            </a>
            <button
              type="button"
              onClick={close}
              className="grid size-11 place-items-center rounded-full border border-line text-fg hover:bg-surface-muted"
            >
              <Icon name="close" />
              <span className="sr-only">{t("a11y.closeMenu")}</span>
            </button>
          </div>

          <nav aria-label={t("a11y.mobileNavigation")} className="flex-1 overflow-y-auto px-(--spacing-gutter) py-6">
            <ul className="flex flex-col">
              {SECTIONS.map((section) => (
                <li key={section.id} className="border-b border-line">
                  <a
                    href={`#${section.id}`}
                    onClick={close}
                    aria-current={active === section.id ? "true" : undefined}
                    className={cn(
                      "flex min-h-14 items-center justify-between py-3 font-display text-h3 font-medium",
                      active === section.id ? "text-accent" : "text-fg",
                    )}
                  >
                    {t(`nav.${section.id}`)}
                    <Icon name="arrowRight" className="size-5 text-fg-subtle" />
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div className="flex items-center justify-between gap-4 border-t border-line px-(--spacing-gutter) py-5">
            <a href="#contact" onClick={close} className={buttonClasses({ variant: "primary" })}>
              {t("header.contactCta")}
            </a>
            <LanguageSwitcher />
          </div>
        </div>
      </dialog>
    </>
  );
}
