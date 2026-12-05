"use client";

import { useId, useState } from "react";
import { useTranslations } from "next-intl";
import { Badge } from "@/components/ui/Badge";
import { Icon, trackIcon } from "@/components/ui/Icon";
import type { Track, TrackLevel } from "@/lib/api/types";
import { cn } from "@/lib/cn";
import { mascotSay } from "@/components/mascot/mascot-events";
import { ContactLink } from "./shared";

const LEVEL_STEPS: Record<TrackLevel, number> = { BEGINNER: 1, INTERMEDIATE: 2, ADVANCED: 3 };

/**
 * Track cards (UX-WIREFRAMES §5). One card is open at a time; the open card spans the whole row and shows the full
 * description, skills, technologies and a pre-filled contact link. The toggle is a real button with aria-expanded.
 * Content whose `locale` differs from the page language (API fallback) carries its own `lang`.
 */
export function TrackList({ tracks, pageLocale }: { tracks: Track[]; pageLocale: string }) {
  const t = useTranslations();
  const [openSlug, setOpenSlug] = useState<string | null>(null);
  const baseId = useId();

  return (
    <ul className="tracks">
      {tracks.map((track, i) => {
        const open = openSlug === track.slug;
        const panelId = `${baseId}-${track.slug}`;
        const steps = LEVEL_STEPS[track.level] ?? 1;
        return (
          <li
            key={track.slug}
            className={cn("track", open && "track--open")}
            lang={track.locale !== pageLocale ? track.locale : undefined}
          >
            <div className="track__head">
              <span className="track__icon" aria-hidden="true">
                <Icon name={trackIcon(track.iconKey)} className="size-6" />
              </span>
              <span className="track__index" aria-hidden="true">
                {String(i + 1).padStart(2, "0")}
              </span>
            </div>

            <h3 className="track__title">{track.title}</h3>
            <p className="track__level">
              <span className="sr-only">{t("paths.levelLabel")}: </span>
              <span className="track__meter" aria-hidden="true">
                {[1, 2, 3].map((n) => (
                  <span key={n} data-on={n <= steps || undefined} />
                ))}
              </span>
              {t(`enums.level.${track.level}`)}
            </p>
            {track.shortDescription && <p className="text-fg-muted">{track.shortDescription}</p>}

            {track.technologies.length > 0 && (
              <ul className="flex flex-wrap gap-2" aria-label={t("paths.techTitle")}>
                {track.technologies.map((tech) => (
                  <li key={tech}>
                    <Badge tone="outline">{tech}</Badge>
                  </li>
                ))}
              </ul>
            )}

            <button
              type="button"
              className="track__toggle group"
              aria-expanded={open}
              aria-controls={panelId}
              data-mascot-react="curious"
              onClick={() => {
                setOpenSlug(open ? null : track.slug);
                if (!open) mascotSay("trackOpen", "excited");
              }}
            >
              <span>{open ? t("paths.hide") : t("paths.show")}</span>
              <span className="track__toggle-icon" aria-hidden="true">
                <Icon name={open ? "close" : "plus"} className="size-4" />
              </span>
            </button>

            <div id={panelId} className="track__panel" hidden={!open}>
              {track.description && <p className="text-lead text-fg">{track.description}</p>}
              <div className="grid gap-8 sm:grid-cols-2">
                {track.skills.length > 0 && (
                  <div>
                    <h4 className="text-eyebrow font-semibold uppercase text-fg-subtle">{t("paths.skillsTitle")}</h4>
                    <ul className="track__skills">
                      {track.skills.map((skill) => (
                        <li key={skill}>{skill}</li>
                      ))}
                    </ul>
                  </div>
                )}
                {track.technologies.length > 0 && (
                  <div>
                    <h4 className="text-eyebrow font-semibold uppercase text-fg-subtle">{t("paths.techTitle")}</h4>
                    <ul className="mt-3 flex flex-wrap gap-2">
                      {track.technologies.map((tech) => (
                        <li key={tech}>
                          <Badge tone="brand">{tech}</Badge>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
              <ContactLink subject={t("paths.askSubject", { title: track.title })}>{t("paths.askCta")}</ContactLink>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
