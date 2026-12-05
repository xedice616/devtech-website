import { useLocale, useTranslations } from "next-intl";
import { Section } from "@/components/ui/Section";
import type { ApiResult, Track } from "@/lib/api/types";
import { accentRich, SectionEmpty, SectionUnavailable } from "./shared";
import { TrackList } from "./TrackList";

/** #paths — Find Your Path: learning tracks from `GET /tracks`. */
export function PathsSection({ result, index }: { result: ApiResult<Track[]>; index: number }) {
  const t = useTranslations("paths");
  const locale = useLocale();
  return (
    <Section
      id="paths"
      eyebrow={t("eyebrow")}
      title={t.rich("title", { accent: accentRich })}
      intro={t("intro")}
      surface="subtle"
      index={index}
      sticker="arrow"
    >
      {!result.ok ? (
        <SectionUnavailable />
      ) : result.data.length === 0 ? (
        <SectionEmpty message={t("empty")} />
      ) : (
        <TrackList tracks={result.data} pageLocale={locale} />
      )}
    </Section>
  );
}
