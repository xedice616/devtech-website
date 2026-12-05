"use client";

import Image from "next/image";
import { useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import { Avatar } from "@/components/ui/Avatar";
import { Badge } from "@/components/ui/Badge";
import { buttonClasses } from "@/components/ui/buttonStyles";
import { Dialog } from "@/components/ui/Dialog";
import { Icon } from "@/components/ui/Icon";
import { Tabs } from "@/components/ui/Tabs";
import type { ActivityType, Story } from "@/lib/api/types";
import { cn } from "@/lib/cn";
import { isExternalImage } from "@/lib/images";
import { ContactLink, ExternalLink, SectionEmpty } from "./shared";

export type StoryView = Story & {
  dateLabel: string | null;
  date: { day: string; month: string; year: string } | null;
  upcoming: boolean;
};

const TYPE_ORDER: ActivityType[] = ["WORKSHOP", "HACKATHON", "IDEATHON", "EVENT", "COLLABORATION"];

/**
 * Tabs: Community activities (the event board) / Member stories (UX-WIREFRAMES §8).
 * - Activities: filter chips for the activity types that actually occur (toggle buttons with aria-pressed);
 *   upcoming activities first (soonest first), then past ones (latest first, the API order).
 * - Member stories: quote-led cards.
 * - Details open in a native <dialog>; an activity links to its external page when one exists, otherwise to the
 *   contact form with a pre-filled subject.
 */
export function StoriesExplorer({ stories, pageLocale }: { stories: StoryView[]; pageLocale: string }) {
  const t = useTranslations();
  const [openSlug, setOpenSlug] = useState<string | null>(null);
  const current = stories.find((s) => s.slug === openSlug) ?? null;

  const activities = stories.filter((s) => s.category === "ACTIVITY");
  const members = stories.filter((s) => s.category === "MEMBER_STORY");

  return (
    <>
      <Tabs
        label={t("stories.tabsLabel")}
        items={[
          {
            id: "activities",
            label: t("stories.activities"),
            content: <ActivityBoard activities={activities} pageLocale={pageLocale} onOpen={setOpenSlug} />,
          },
          {
            id: "members",
            label: t("stories.members"),
            content:
              members.length === 0 ? (
                <SectionEmpty message={t("stories.emptyMembers")} />
              ) : (
                <ul className="member-stories">
                  {members.map((story) => (
                    <li key={story.slug}>
                      <MemberStoryCard story={story} pageLocale={pageLocale} onOpen={setOpenSlug} />
                    </li>
                  ))}
                </ul>
              ),
          },
        ]}
      />

      <Dialog open={current !== null} onClose={() => setOpenSlug(null)} title={current?.title ?? ""} closeLabel={t("a11y.close")}>
        {current && <StoryDetails story={current} pageLocale={pageLocale} onLeave={() => setOpenSlug(null)} />}
      </Dialog>
    </>
  );
}

function ActivityBoard({ activities, pageLocale, onOpen }: { activities: StoryView[]; pageLocale: string; onOpen: (slug: string) => void }) {
  const t = useTranslations();
  const [filter, setFilter] = useState<ActivityType | "ALL">("ALL");
  const types = useMemo(
    () => TYPE_ORDER.filter((type) => activities.some((a) => a.activityType === type)),
    [activities],
  );

  const shown = activities.filter((a) => filter === "ALL" || a.activityType === filter);
  const upcoming = shown.filter((a) => a.upcoming).sort((a, b) => (a.occurredOn ?? "").localeCompare(b.occurredOn ?? ""));
  const past = shown.filter((a) => !a.upcoming);

  if (activities.length === 0) return <SectionEmpty message={t("stories.emptyActivities")} />;

  return (
    <div className="flex flex-col gap-10">
      {types.length > 1 && (
        <div role="group" aria-label={t("stories.filterLabel")} className="chips">
          {(["ALL", ...types] as const).map((type) => (
            <button key={type} type="button" className="chip" aria-pressed={filter === type} onClick={() => setFilter(type)}>
              {type === "ALL" ? t("stories.all") : t(`enums.activityType.${type}`)}
            </button>
          ))}
        </div>
      )}

      {shown.length === 0 && <SectionEmpty message={t("stories.emptyActivities")} />}

      {[
        { key: "upcoming", items: upcoming, title: t("stories.upcoming") },
        { key: "past", items: past, title: t("stories.past") },
      ]
        .filter((group) => group.items.length > 0)
        .map((group) => (
          <div key={group.key}>
            {upcoming.length > 0 && (
              <h3 className={cn("board__group", group.key === "upcoming" && "board__group--upcoming")}>{group.title}</h3>
            )}
            <ul className="board">
              {group.items.map((story) => (
                <li key={story.slug}>
                  <ActivityCard story={story} pageLocale={pageLocale} onOpen={onOpen} titleTag={upcoming.length > 0 ? "h4" : "h3"} />
                </li>
              ))}
            </ul>
          </div>
        ))}
    </div>
  );
}

/** `titleTag`: h4 under an "Upcoming"/"Past" group heading (h3), otherwise h3 directly under the section's h2. */
function ActivityCard({ story, pageLocale, onOpen, titleTag: Title }: {
  story: StoryView;
  pageLocale: string;
  onOpen: (slug: string) => void;
  titleTag: "h3" | "h4";
}) {
  const t = useTranslations();
  return (
    <article
      className={cn("activity", story.upcoming && "activity--upcoming")}
      lang={story.locale !== pageLocale ? story.locale : undefined}
      data-mascot-react={story.upcoming ? "excited" : undefined}
      data-mascot-say={story.upcoming ? "upcoming" : undefined}
    >
      {story.date && (
        <p className="activity__date">
          <span className="sr-only">{story.dateLabel}</span>
          <span aria-hidden="true" className="activity__day">
            {story.date.day}
          </span>
          <span aria-hidden="true" className="activity__month">
            {story.date.month} {story.date.year}
          </span>
        </p>
      )}
      <div className="activity__body">
        <p className="flex flex-wrap items-center gap-2">
          {story.upcoming && <Badge className="badge-upcoming">{t("stories.upcoming")}</Badge>}
          {story.activityType && <Badge tone="outline">{t(`enums.activityType.${story.activityType}`)}</Badge>}
        </p>
        <Title className="activity__title">{story.title}</Title>
        {story.location && (
          <p className="flex items-center gap-1.5 text-sm text-fg-muted">
            <Icon name="mapPin" className="size-4" />
            {story.location}
          </p>
        )}
        {story.summary && <p className="text-fg-muted">{story.summary}</p>}
        <button
          type="button"
          className="text-button group"
          aria-label={t("stories.readMoreFor", { title: story.title })}
          onClick={() => onOpen(story.slug)}
        >
          {t("stories.readMore")}
          <Icon name="arrowRight" className="size-4 transition-transform duration-(--duration-fast) group-hover:translate-x-1" />
        </button>
      </div>
    </article>
  );
}

function MemberStoryCard({ story, pageLocale, onOpen }: { story: StoryView; pageLocale: string; onOpen: (slug: string) => void }) {
  const t = useTranslations();
  return (
    <article className="member-story" lang={story.locale !== pageLocale ? story.locale : undefined}>
      <Icon name="quote" className="member-story__quote" />
      <h3 className="member-story__title">{story.title}</h3>
      {story.summary && <p className="text-fg-muted">{story.summary}</p>}
      <div className="member-story__footer">
        {story.subjectName && <Avatar name={story.subjectName} src={story.subjectPhotoUrl} size="sm" />}
        <p className="flex flex-col">
          <span className="font-semibold text-fg">{story.subjectName}</span>
          {story.subjectRole && <span className="text-sm text-fg-muted">{story.subjectRole}</span>}
        </p>
        <button
          type="button"
          className="text-button group ml-auto"
          aria-label={t("stories.readMoreFor", { title: story.title })}
          onClick={() => onOpen(story.slug)}
        >
          {t("stories.readStory")}
          <Icon name="arrowRight" className="size-4 transition-transform duration-(--duration-fast) group-hover:translate-x-1" />
        </button>
      </div>
    </article>
  );
}

function StoryDetails({ story, pageLocale, onLeave }: { story: StoryView; pageLocale: string; onLeave: () => void }) {
  const t = useTranslations();
  return (
    <div className="flex flex-col gap-6" lang={story.locale !== pageLocale ? story.locale : undefined}>
      {story.category === "ACTIVITY" ? (
        <p className="flex flex-wrap items-center gap-x-4 gap-y-2 text-fg-muted">
          {story.upcoming && <Badge className="badge-upcoming">{t("stories.upcoming")}</Badge>}
          {story.activityType && <Badge tone="outline">{t(`enums.activityType.${story.activityType}`)}</Badge>}
          {story.dateLabel && (
            <span className="inline-flex items-center gap-1.5">
              <Icon name="calendar" className="size-4" />
              {story.dateLabel}
            </span>
          )}
          {story.location && (
            <span className="inline-flex items-center gap-1.5">
              <Icon name="mapPin" className="size-4" />
              {story.location}
            </span>
          )}
        </p>
      ) : (
        <div className="flex items-center gap-3">
          {story.subjectName && <Avatar name={story.subjectName} src={story.subjectPhotoUrl} size="md" />}
          <p className="flex flex-col">
            <span className="font-semibold">{story.subjectName}</span>
            {story.subjectRole && <span className="text-sm text-fg-muted">{story.subjectRole}</span>}
          </p>
        </div>
      )}

      {story.coverImageUrl && (
        <div className="relative aspect-video overflow-hidden rounded-lg bg-surface-muted">
          <Image src={story.coverImageUrl} alt="" fill unoptimized={isExternalImage(story.coverImageUrl)} sizes="(min-width: 640px) 720px, 100vw" className="object-cover" />
        </div>
      )}

      {story.body && <p className="whitespace-pre-line leading-relaxed">{story.body}</p>}

      {story.externalUrl ? (
        <div className="flex flex-col items-start gap-2">
          <ExternalLink href={story.externalUrl} className={buttonClasses()}>
            {t("stories.register")}
            <Icon name="arrowUpRight" className="size-4" />
          </ExternalLink>
          {story.category === "ACTIVITY" && <p className="text-sm text-fg-subtle">{t("stories.registerNote")}</p>}
        </div>
      ) : (
        story.category === "ACTIVITY" && (
          <ContactLink
            subject={t("stories.askSubject", { title: story.title })}
            onClick={(event) => {
              // Close the dialog first: it returns focus to its trigger, which would scroll back to the card.
              event.preventDefault();
              onLeave();
              window.setTimeout(() => {
                document.getElementById("contact")?.scrollIntoView();
                history.replaceState(null, "", "#contact");
              }, 60);
            }}
          >
            {t("stories.ask")}
          </ContactLink>
        )
      )}
    </div>
  );
}
