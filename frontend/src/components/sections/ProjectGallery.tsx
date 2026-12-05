"use client";

import Image from "next/image";
import { useState } from "react";
import { useTranslations } from "next-intl";
import { Badge } from "@/components/ui/Badge";
import { buttonClasses } from "@/components/ui/buttonStyles";
import { Dialog } from "@/components/ui/Dialog";
import { Icon } from "@/components/ui/Icon";
import type { Project } from "@/lib/api/types";
import { isExternalImage } from "@/lib/images";
import { ExternalLink } from "./shared";

const VISIBLE_TECH = 3;

/**
 * Project cards and the details dialog (UX-WIREFRAMES §7). The card is not clickable as a whole — its
 * "View details" button opens a native <dialog> (focus trap, Esc, focus returns to the button). Without a cover
 * image the card shows a monogram "specimen" plate instead of a stock picture.
 */
export function ProjectGallery({ projects, pageLocale }: { projects: Project[]; pageLocale: string }) {
  const t = useTranslations();
  const [openSlug, setOpenSlug] = useState<string | null>(null);
  const current = projects.find((p) => p.slug === openSlug) ?? null;

  return (
    <>
      <ul className="projects">
        {projects.map((project, i) => {
          const extra = project.techStack.length - VISIBLE_TECH;
          return (
            <li key={project.slug}>
              <article className="project" lang={project.locale !== pageLocale ? project.locale : undefined}>
                <Cover project={project} index={i} />
                <div className="project__body">
                  <p className="project__meta">
                    <span className="project__status" data-status={project.status}>
                      {t(`enums.projectStatus.${project.status}`)}
                    </span>
                    {project.year && <span>{project.year}</span>}
                  </p>
                  <h3 className="project__title">{project.title}</h3>
                  {project.summary && <p className="text-fg-muted">{project.summary}</p>}
                  {project.techStack.length > 0 && (
                    <ul className="flex flex-wrap gap-2" aria-label={t("projects.techTitle")}>
                      {project.techStack.slice(0, VISIBLE_TECH).map((tech) => (
                        <li key={tech}>
                          <Badge tone="outline">{tech}</Badge>
                        </li>
                      ))}
                      {extra > 0 && (
                        <li>
                          <Badge tone="neutral">{t("projects.more", { count: extra })}</Badge>
                        </li>
                      )}
                    </ul>
                  )}
                  <button
                    type="button"
                    className={buttonClasses({ variant: "secondary", className: "project__open" })}
                    aria-label={t("projects.detailsFor", { title: project.title })}
                    data-mascot-react="curious"
                    onClick={() => setOpenSlug(project.slug)}
                  >
                    {t("projects.details")}
                    <Icon name="arrowUpRight" className="size-4" />
                  </button>
                </div>
              </article>
            </li>
          );
        })}
      </ul>

      <Dialog open={current !== null} onClose={() => setOpenSlug(null)} title={current?.title ?? ""} closeLabel={t("a11y.close")}>
        {current && (
          <div className="flex flex-col gap-6" lang={current.locale !== pageLocale ? current.locale : undefined}>
            <p className="project__meta">
              <span className="project__status" data-status={current.status}>
                {t(`enums.projectStatus.${current.status}`)}
              </span>
              {current.year && <span>{current.year}</span>}
            </p>
            {current.coverImageUrl && (
              <div className="relative aspect-video overflow-hidden rounded-lg bg-surface-muted">
                <Image src={current.coverImageUrl} alt="" fill unoptimized={isExternalImage(current.coverImageUrl)} sizes="(min-width: 640px) 720px, 100vw" className="object-cover" />
              </div>
            )}
            {current.description && <p className="whitespace-pre-line leading-relaxed text-fg">{current.description}</p>}
            {current.techStack.length > 0 && (
              <div>
                <h3 className="text-eyebrow font-semibold uppercase text-fg-subtle">{t("projects.techTitle")}</h3>
                <ul className="mt-3 flex flex-wrap gap-2">
                  {current.techStack.map((tech) => (
                    <li key={tech}>
                      <Badge tone="brand">{tech}</Badge>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {(current.repoUrl || current.liveUrl) && (
              <div className="flex flex-wrap gap-3">
                {current.repoUrl && (
                  <ExternalLink href={current.repoUrl} className={buttonClasses({ variant: "secondary" })}>
                    <Icon name="github" className="size-4.5" />
                    {t("projects.repo")}
                  </ExternalLink>
                )}
                {current.liveUrl && (
                  <ExternalLink href={current.liveUrl} className={buttonClasses()}>
                    {t("projects.live")}
                    <Icon name="arrowUpRight" className="size-4" />
                  </ExternalLink>
                )}
              </div>
            )}
          </div>
        )}
      </Dialog>
    </>
  );
}

function Cover({ project, index }: { project: Project; index: number }) {
  if (project.coverImageUrl) {
    return (
      <div className="project__cover">
        <Image src={project.coverImageUrl} alt="" fill unoptimized={isExternalImage(project.coverImageUrl)} sizes="(min-width: 1024px) 380px, (min-width: 768px) 50vw, 100vw" className="object-cover" />
      </div>
    );
  }
  const monogram = project.title
    .replace(/^[^\p{L}\p{N}]+/u, "")
    .slice(0, 2)
    .toLocaleUpperCase(project.locale);
  return (
    <div className="project__cover project__cover--plate" aria-hidden="true">
      <span className="project__monogram">{monogram}</span>
      <span className="project__plate-no">{`#${String(index + 1).padStart(3, "0")}`}</span>
      <span className="project__plate-code">{"</>"}</span>
    </div>
  );
}
