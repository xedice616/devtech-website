import { notFound } from "next/navigation";
import { connection } from "next/server";
import { hasLocale } from "next-intl";
import { setRequestLocale } from "next-intl/server";
import { Hero } from "@/components/hero/Hero";
import { PageShell } from "@/components/layout/PageShell";
import { AboutSection } from "@/components/sections/AboutSection";
import { ContactSection } from "@/components/sections/ContactSection";
import { FaqSection } from "@/components/sections/FaqSection";
import { PartnersSection } from "@/components/sections/PartnersSection";
import { PathsSection } from "@/components/sections/PathsSection";
import { PeopleSection } from "@/components/sections/PeopleSection";
import { ProjectsSection } from "@/components/sections/ProjectsSection";
import { StoriesSection } from "@/components/sections/StoriesSection";
import { SECTION_IDS, type SectionId } from "@/config/sections";
import { routing } from "@/i18n/routing";
import { getFaqs, getPartners, getPeople, getProjects, getStories, getTracks } from "@/lib/api/content.server";

/**
 * The landing page (INFORMATION-ARCHITECTURE §4): the hero and nine content sections in the approved order.
 *
 * Data (ARCHITECTURE §5): the content endpoints are fetched in parallel with the page language. Each section gets
 * its own result, so a failed request only affects that section. The page renders on request (not at build time),
 * so the build never depends on a running backend; responses are cached for an hour by the API client.
 */
export default async function HomePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  // The layout validates too, but layout and page render in parallel: without this guard an unknown segment such
  // as /favicon.ico would still fire seven backend requests (lang=favicon.ico) before the 404.
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  await connection();

  const [tracks, team, mentors, projects, stories, partners, faqs] = await Promise.all([
    getTracks(locale),
    getPeople(locale, ["TEAM"]),
    getPeople(locale, ["MENTOR", "SPEAKER"]),
    getProjects(locale),
    getStories(locale),
    getPartners(locale),
    getFaqs(locale),
  ]);

  // Position of each section on the page (1-based), shown as the large outlined numeral beside its heading.
  const at = (id: SectionId) => SECTION_IDS.indexOf(id);

  return (
    <PageShell homeHref={`/${locale}`} sectionIds={SECTION_IDS}>
      <Hero />
      <AboutSection index={at("about")} />
      <PathsSection result={tracks} index={at("paths")} />
      <PeopleSection variant="team" result={team} index={at("team")} surface="light" sticker="rays" />
      <PeopleSection variant="mentors" result={mentors} index={at("mentors")} surface="subtle" sticker="loop" />
      <ProjectsSection result={projects} index={at("projects")} />
      <StoriesSection result={stories} index={at("stories")} />
      <PartnersSection result={partners} index={at("partners")} />
      <FaqSection result={faqs} index={at("faq")} />
      <ContactSection index={at("contact")} />
    </PageShell>
  );
}
