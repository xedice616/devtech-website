import { useLocale, useTranslations } from "next-intl";
import { Sticker } from "@/components/stickers/Sticker";
import { Accordion } from "@/components/ui/Accordion";
import { Section } from "@/components/ui/Section";
import type { ApiResult, Faq } from "@/lib/api/types";
import { ContactLink, SectionEmpty, SectionUnavailable } from "./shared";

/**
 * #faq (UX-WIREFRAMES §10): an accordion (several panels may be open) beside a "didn't find your answer?" note
 * that leads to the contact form. Answers keep the API's line breaks.
 */
export function FaqSection({ result, index }: { result: ApiResult<Faq[]>; index: number }) {
  const t = useTranslations("faq");
  const pageLocale = useLocale();
  return (
    <Section id="faq" eyebrow={t("eyebrow")} title={t("title")} surface="light" index={index} sticker="question">
      <div className="faq">
        <div className="faq__list">
          {!result.ok ? (
            <SectionUnavailable />
          ) : result.data.length === 0 ? (
            <SectionEmpty message={t("empty")} />
          ) : (
            <Accordion
              items={result.data.map((item) => ({
                id: item.slug,
                title: <span lang={item.locale !== pageLocale ? item.locale : undefined}>{item.question}</span>,
                content: (
                  <p className="whitespace-pre-line" lang={item.locale !== pageLocale ? item.locale : undefined}>
                    {item.answer}
                  </p>
                ),
              }))}
            />
          )}
        </div>
        <aside className="faq__aside">
          <Sticker name="question" tone="ink" className="faq__sticker" />
          <p className="faq__aside-note">{t("ctaNote")}</p>
          <ContactLink>{t("cta")}</ContactLink>
        </aside>
      </div>
    </Section>
  );
}
