import { useLocale, useTranslations } from "next-intl";
import { Section } from "@/components/ui/Section";
import type { ApiResult, Project } from "@/lib/api/types";
import { ProjectGallery } from "./ProjectGallery";
import { accentRich, SectionEmpty, SectionUnavailable } from "./shared";

/** #projects — community projects from `GET /projects` on the dark "lab at night" surface. */
export function ProjectsSection({ result, index }: { result: ApiResult<Project[]>; index: number }) {
  const t = useTranslations("projects");
  const locale = useLocale();
  return (
    <Section
      id="projects"
      eyebrow={t("eyebrow")}
      title={t.rich("title", { accent: accentRich })}
      intro={t("intro")}
      surface="dark"
      index={index}
      sticker="code"
    >
      {!result.ok ? (
        <SectionUnavailable />
      ) : result.data.length === 0 ? (
        <SectionEmpty message={t("empty")} />
      ) : (
        <ProjectGallery projects={result.data} pageLocale={locale} />
      )}
    </Section>
  );
}
