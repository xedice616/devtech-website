import { useLocale, useTranslations } from "next-intl";
import { PageShell } from "@/components/layout/PageShell";
import { Firefly } from "@/components/mascot/Firefly";
import { Sticker } from "@/components/stickers/Sticker";
import { buttonClasses } from "@/components/ui/buttonStyles";
import { Container } from "@/components/ui/Container";

/** Localized 404 — the firefly guide lands beside the message and lights the way home. */
export default function LocaleNotFound() {
  const t = useTranslations("notFound");
  const home = `/${useLocale()}`;
  return (
    <PageShell homeHref={home} mascot="notFound">
      <div className="surface-dark">
        <Container className="grid min-h-[calc(100svh-var(--header-h))] items-center gap-10 py-(--spacing-section) md:grid-cols-[minmax(0,1fr)_auto]">
          <div className="max-w-xl">
            <p className="flex items-center gap-3 font-display text-display font-medium text-accent">
              404
              <Sticker name="question" tone="lime" className="size-10" />
            </p>
            <h1 className="mt-4 font-display text-h1 font-medium">{t("title")}</h1>
            <p className="mt-4 text-lead text-fg-muted">{t("body")}</p>
            <a href={home} className={buttonClasses({ size: "lg", className: "mt-8" })} data-mascot-react="excited">
              {t("back")}
            </a>
          </div>
          <div className="relative mx-auto size-56 md:size-72">
            <div className="absolute inset-0" data-mascot-anchor="notFound">
              <Firefly expression="curious" className="hero__guide-placeholder size-full" />
            </div>
            <Sticker name="loop" tone="lime" className="absolute -bottom-4 left-2 size-10 -rotate-12" />
            <Sticker name="sparkle" tone="lime" className="absolute right-2 top-4 size-6" />
          </div>
        </Container>
      </div>
    </PageShell>
  );
}
