import { useLocale, useTranslations } from "next-intl";
import { Section } from "@/components/ui/Section";
import type { ApiResult, Story } from "@/lib/api/types";
import { dateParts, formatDate, isUpcoming, todayIso } from "@/lib/format";
import { accentRich, SectionUnavailable } from "./shared";
import { StoriesExplorer, type StoryView } from "./StoriesExplorer";

/**
 * #stories — the community's events and member stories from `GET /stories` (both categories in one request; the
 * tabs filter on the client). Dates and the "Upcoming" flag are computed here on the server, so the client never
 * disagrees with the rendered HTML. No registration happens on this site: an upcoming activity links to its
 * `externalUrl` when DevTech provides one (PRODUCT-STRATEGY §7.4).
 */
export function StoriesSection({ result, index }: { result: ApiResult<Story[]>; index: number }) {
  const t = useTranslations("stories");
  const locale = useLocale();
  const today = todayIso();

  const views: StoryView[] = result.ok
    ? result.data.map((story) => ({
        ...story,
        dateLabel: formatDate(story.occurredOn, locale),
        date: dateParts(story.occurredOn, locale),
        upcoming: story.category === "ACTIVITY" && isUpcoming(story.occurredOn, today),
      }))
    : [];

  return (
    <Section
      id="stories"
      eyebrow={t("eyebrow")}
      title={t.rich("title", { accent: accentRich })}
      intro={t("intro")}
      surface="light"
      index={index}
      sticker="underline"
    >
      {result.ok ? <StoriesExplorer stories={views} pageLocale={locale} /> : <SectionUnavailable />}
    </Section>
  );
}
