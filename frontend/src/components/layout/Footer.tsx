import { useTranslations } from "next-intl";
import { buttonClasses } from "@/components/ui/buttonStyles";
import { Container } from "@/components/ui/Container";
import { FOOTER_SECTIONS } from "@/config/sections";
import { LanguageSwitcher } from "./LanguageSwitcher";
import { Logo } from "./Logo";

/**
 * Footer on the dark brand surface (UX-WIREFRAMES §12): brand · sections · contact; bottom bar with © and AZ|EN.
 * Social/community channels are intentionally absent until DevTech supplies official links
 * (PRODUCT-STRATEGY §10) — no placeholder or guessed URLs.
 */
export function Footer({ homeHref, sectionLinks = true }: { homeHref: string; sectionLinks?: boolean }) {
  const t = useTranslations();
  const anchor = (id: string) => (sectionLinks ? `#${id}` : `${homeHref}#${id}`);
  const year = new Date().getFullYear();

  return (
    <footer className="surface-dark border-t border-line">
      <Container className="grid gap-12 py-16 md:grid-cols-2 lg:grid-cols-[1.2fr_1.5fr_1fr]">
        <div>
          <a href={sectionLinks ? "#home" : homeHref} className="inline-block rounded-full">
            <Logo size={80} alt={t("a11y.homeLink")} />
          </a>
        </div>

        <nav aria-label={t("a11y.footerNavigation")}>
          <h2 className="text-eyebrow font-semibold uppercase text-fg-subtle">{t("footer.sectionsTitle")}</h2>
          <ul className="mt-5 grid grid-cols-2 gap-x-6 gap-y-1">
            {FOOTER_SECTIONS.map((section) => (
              <li key={section.id}>
                <a href={anchor(section.id)} className="inline-flex min-h-11 items-center text-fg-muted transition-colors hover:text-fg">
                  {t(`nav.${section.id}`)}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div>
          <h2 className="text-eyebrow font-semibold uppercase text-fg-subtle">{t("footer.contactTitle")}</h2>
          <a href={anchor("contact")} className={buttonClasses({ variant: "secondary", className: "mt-5" })}>
            {t("footer.contactCta")}
          </a>
        </div>
      </Container>

      <div className="border-t border-line">
        <Container className="flex flex-wrap items-center justify-between gap-4 py-5">
          <p className="text-sm text-fg-subtle">{t("footer.copyright", { year })}</p>
          <LanguageSwitcher />
        </Container>
      </div>
    </footer>
  );
}
