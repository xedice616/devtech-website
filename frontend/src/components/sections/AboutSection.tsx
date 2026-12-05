import { useTranslations } from "next-intl";
import { Sticker, type StickerName } from "@/components/stickers/Sticker";
import { Icon } from "@/components/ui/Icon";
import { Section } from "@/components/ui/Section";
import { accentRich, Annotation } from "./shared";

const DOINGS: { key: "learn" | "build" | "grow"; sticker: StickerName }[] = [
  { key: "learn", sticker: "arrow" },
  { key: "build", sticker: "code" },
  { key: "grow", sticker: "sparkle" },
];

const AUDIENCES = ["students", "mentors", "partners"] as const;

/**
 * #about — an editorial spread on the dark surface (the hero's scroll dive lands here): the mission as a large
 * display paragraph, "what we do" as a numbered list, and "who it's for" as a ribbon. Static UI copy; it is a
 * DRAFT pending DevTech approval (PRODUCT-STRATEGY §10 Q1) and makes no figures or organisational claims.
 */
export function AboutSection({ index }: { index: number }) {
  const t = useTranslations("about");
  return (
    <Section
      id="about"
      eyebrow={t("eyebrow")}
      title={t.rich("title", { accent: accentRich })}
      surface="dark"
      index={index}
      sticker="sparkle"
      className="about"
    >
      <div className="grid gap-14 lg:grid-cols-[1.25fr_1fr] lg:gap-20">
        <div className="relative">
          <p className="about__lead">{t("lead")}</p>
          <Annotation className="about__note">{t("note")}</Annotation>
        </div>

        <div>
          <h3 className="text-eyebrow font-semibold uppercase text-fg-subtle">{t("doTitle")}</h3>
          <ol className="about__list">
            {DOINGS.map(({ key, sticker }, i) => (
              <li key={key} className="about__item">
                <span className="about__num" aria-hidden="true">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <div>
                  <h4 className="flex items-center gap-2 text-h4 font-semibold text-fg">
                    {t(`do.${key}.title`)}
                    <Sticker name={sticker} tone="lime" className="about__item-sticker" />
                  </h4>
                  <p className="mt-1.5 text-fg-muted">{t(`do.${key}.body`)}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>

      <div className="about__ribbon">
        <h3 className="text-eyebrow font-semibold uppercase text-fg-subtle">{t("forTitle")}</h3>
        <ul className="about__audiences">
          {AUDIENCES.map((key) => (
            <li key={key}>
              <Sticker name="sparkle" tone="lime" className="size-3.5" />
              {t(`for.${key}`)}
            </li>
          ))}
        </ul>
        <a href="#team" className="contact-link group">
          <span>{t("teamCta")}</span>
          <Icon name="arrowRight" className="size-4 transition-transform duration-(--duration-fast) group-hover:translate-x-1" />
        </a>
      </div>
    </Section>
  );
}
