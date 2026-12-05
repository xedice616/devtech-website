import { getTranslations, setRequestLocale } from "next-intl/server";
import { PageShell } from "@/components/layout/PageShell";
import { Section, type SectionSurface } from "@/components/ui/Section";
import { SECTIONS, SECTION_IDS } from "@/config/sections";
import type { Locale } from "@/i18n/routing";

/**
 * Landing-page skeleton: the real frame (header, ten anchored sections in the approved order, footer) so
 * navigation, active-section tracking and the language switch can be verified. Section content is built in
 * the sections phase; until then each section shows only its name and a "pending" note — no invented copy.
 */
const SURFACE: Partial<Record<(typeof SECTIONS)[number]["id"], SectionSurface>> = {
  home: "dark",
  paths: "subtle",
  mentors: "subtle",
  stories: "subtle",
  faq: "subtle",
};

export default async function HomePage({ params }: { params: Promise<{ locale: string }> }) {
  const locale = (await params).locale as Locale; // validated in [locale]/layout.tsx
  setRequestLocale(locale);
  const t = await getTranslations();

  return (
    <PageShell homeHref={`/${locale}`} sectionIds={SECTION_IDS}>
      {SECTIONS.map((section) => (
        <Section
          key={section.id}
          id={section.id}
          headingLevel={section.id === "home" ? 1 : 2}
          title={section.id === "home" ? "DevTech" : t(`nav.${section.id}`)}
          intro={t("home.sectionPending")}
          surface={SURFACE[section.id] ?? "light"}
          className={section.id === "home" ? "min-h-[60dvh]" : undefined}
        />
      ))}
    </PageShell>
  );
}
