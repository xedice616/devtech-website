import { Fragment, type CSSProperties } from "react";
import { useTranslations } from "next-intl";
import { Firefly } from "@/components/mascot/Firefly";
import { Sticker, StickerNote } from "@/components/stickers/Sticker";
import { Icon } from "@/components/ui/Icon";
import { buttonClasses } from "@/components/ui/buttonStyles";
import { Container } from "@/components/ui/Container";
import { Eyebrow } from "@/components/ui/Section";
import { splitAccentWords, stripAccent } from "@/lib/accent-text";
import { cn } from "@/lib/cn";
import { HeroStage } from "./HeroStage";

/**
 * #home — "Find your light". A night garden of firefly lights (WebGL, scene/createLightField.ts) and the DevTech
 * firefly guide, large, as the hero's main character. The guide is the global mascot: it flies in and settles on
 * this stage's anchor (`data-mascot-anchor="home"`), its light brightens the fireflies around it, and when the
 * visitor scrolls it flies forward with the camera into the page — then docks at the edge and keeps guiding.
 *
 * Server component: copy, CTAs and a static firefly (shown only if the global guide cannot take over) are plain
 * HTML. Copy is DRAFT (hero.* messages) until DevTech approves it (PRODUCT-STRATEGY §10 Q1); no figures row.
 */
export function Hero() {
  const t = useTranslations();
  const title = t.raw("hero.title") as string;
  const words = splitAccentWords(title);
  const stagger = (i: number) => ({ "--i": i }) as CSSProperties;

  return (
    <HeroStage labelledBy="home-heading" fallback={<div className="hero-fallback" />}>
      <div className="hero__guide">
        <div className="hero__anchor" data-mascot-anchor="home">
          <Firefly className="hero__guide-placeholder size-full" />
        </div>
        <div className="hero__stickers" aria-hidden="true">
          <span className="hero__note">
            <StickerNote>{t("hero.guideNote")}</StickerNote>
            <Sticker name="arrow" tone="cream" className="hero__note-arrow" />
          </span>
          <Sticker name="sparkle" tone="lime" className="hero__spark hero__spark--a" />
          <Sticker name="sparkle" tone="mint" className="hero__spark hero__spark--b" />
          <Sticker name="code" tone="mint" className="hero__code" />
          <Sticker name="rays" tone="lime" className="hero__rays" />
        </div>
      </div>

      <Container className="hero__layout">
        <div className="hero__top">
          <Eyebrow className="hero-enter" style={stagger(0)}>
            {t("hero.eyebrow")}
          </Eyebrow>
          <p className="hero__hint" aria-hidden="true">
            <span className="hero__hint-fine">{t("hero.hint")}</span>
            <span className="hero__hint-touch">{t("hero.hintTouch")}</span>
          </p>
        </div>

        <div className="hero__content">
          <h1 id="home-heading" className="hero__title font-display font-medium">
            <span className="sr-only">{stripAccent(title)}</span>
            <span aria-hidden="true">
              {words.map((word, i) => (
                <Fragment key={i}>
                  {i > 0 && " "}
                  <span className={cn("hero-title__word", word.some((p) => p.accent) && "hero-title__word--accent")}>
                    <span className="hero-title__inner" style={stagger(i + 1)}>
                      {word.map((part, j) => (
                        <span key={j} className={cn(part.accent && "hero-title__accent")}>
                          {part.text}
                        </span>
                      ))}
                    </span>
                  </span>
                  {word.some((p) => p.accent) && <Sticker name="underline" tone="lime" className="hero-title__underline" />}
                </Fragment>
              ))}
            </span>
          </h1>

          <div className="hero__footer">
            <p className="hero-enter max-w-md text-lead text-fg-muted" style={stagger(words.length + 1)}>
              {t("hero.lead")}
              <StickerNote className="hero__light-note">
                <Sticker name="sparkle" tone="lime" className="size-3.5" />
                {t("hero.lightNote")}
              </StickerNote>
            </p>
            <div className="hero-enter flex flex-col gap-3 sm:flex-row sm:flex-wrap" style={stagger(words.length + 2)}>
              <a
                href="#paths"
                data-hero-energy
                data-mascot-react="excited"
                data-mascot-say="cta"
                className={buttonClasses({ size: "lg", className: "hero-cta group w-full sm:w-auto" })}
              >
                <span>{t("hero.primaryCta")}</span>
                <span className="hero-cta__icon" aria-hidden="true">
                  <Icon name="arrowRight" className="size-4" />
                </span>
              </a>
              <a
                href="#contact"
                data-hero-energy
                data-mascot-react="curious"
                data-mascot-say="contactCta"
                className={buttonClasses({ variant: "secondary", size: "lg", className: "w-full sm:w-auto" })}
              >
                {t("hero.secondaryCta")}
              </a>
            </div>
          </div>
        </div>

        <a href="#about" className="hero-scroll-cue hero-enter" style={stagger(words.length + 4)}>
          <span aria-hidden="true">{t("hero.scrollCue")}</span>
          <span className="sr-only">{t("hero.scrollCueLabel")}</span>
          <span aria-hidden="true" className="hero-scroll-cue__track">
            <span className="hero-scroll-cue__fill" />
          </span>
        </a>
      </Container>
    </HeroStage>
  );
}
