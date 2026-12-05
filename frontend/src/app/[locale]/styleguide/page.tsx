import type { Metadata } from "next";
import type { ReactNode } from "react";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Logo } from "@/components/layout/Logo";
import { PageShell } from "@/components/layout/PageShell";
import { Firefly } from "@/components/mascot/Firefly";
import { Sticker, StickerNote } from "@/components/stickers/Sticker";
import { DialogDemo, DisclosureDemo, FormDemo } from "@/components/styleguide/Demos";
import {
  Alert, Avatar, Badge, Button, buttonClasses, Card, CardBody, CardFooter, CardMedia, CardTitle,
  Container, EmptyState, Eyebrow, Icon,
} from "@/components/ui";
import type { Locale } from "@/i18n/routing";
import { cn } from "@/lib/cn";
import { CONTRAST_PAIRS, contrastRatio, resolveColor } from "@/lib/design-tokens";
import { loadTokens } from "@/lib/design-tokens.server";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const t = await getTranslations({ locale: (await params).locale as Locale, namespace: "styleguide" });
  // Development tool: never indexed, never in the sitemap.
  return { title: t("title"), robots: { index: false, follow: false } };
}

const STICKERS = ["sparkle", "arrow", "loop", "code", "cursor", "rays", "question", "underline"] as const;

const GROUPS = ["brand", "colors", "typography", "spacing", "buttons", "badges", "cards", "forms", "feedback", "disclosure", "dialog", "avatars", "mascot", "stickers"] as const;

function Block({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="scroll-mt-28 border-t border-line py-14">
      <h2 id={`${id}-title`} className="font-display text-h2 font-medium">
        {title}
      </h2>
      <div className="mt-8">{children}</div>
    </section>
  );
}

function Label({ children }: { children: ReactNode }) {
  return <p className="mb-3 text-xs font-semibold uppercase tracking-[0.12em] text-fg-subtle">{children}</p>;
}

export default async function StyleGuidePage({ params }: { params: Promise<{ locale: string }> }) {
  const locale = (await params).locale as Locale;
  setRequestLocale(locale);
  const t = await getTranslations();
  const tokens = loadTokens();
  const ramps = ["forest", "mint", "cream", "ink", "red"].map((ramp) => ({
    ramp,
    swatches: Object.entries(tokens.palette).filter(([name]) => name.startsWith(`color-${ramp}-`)),
  }));

  const ratioRows = (surface: "light" | "dark") =>
    CONTRAST_PAIRS.map((pair) => {
      const roles = tokens[surface];
      const fg = resolveColor(roles[pair.fg], tokens.palette);
      const bg = resolveColor(roles[pair.bg], tokens.palette);
      return { ...pair, ratio: fg && bg ? contrastRatio(fg, bg) : null };
    });

  return (
    <PageShell homeHref={`/${locale}`} mascot="styleguide">
      <div className="surface-dark">
        <Container className="py-16 md:py-24">
          <Eyebrow>DevTech UI</Eyebrow>
          <h1 className="mt-4 font-display text-display font-medium">{t("styleguide.title")}</h1>
          <p className="mt-6 max-w-2xl text-lead text-fg-muted">{t("styleguide.intro")}</p>
          <p className="mt-4 text-sm text-fg-subtle">{t("styleguide.sampleNotice")}</p>
        </Container>
      </div>

      <Container className="grid gap-10 py-10 lg:grid-cols-[13rem_1fr]">
        <nav aria-label={t("styleguide.toc")} className="lg:sticky lg:top-[calc(var(--header-h)+2rem)] lg:self-start">
          <p className="text-eyebrow font-semibold uppercase text-fg-subtle">{t("styleguide.toc")}</p>
          <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1 lg:flex-col">
            {GROUPS.map((group) => (
              <li key={group}>
                <a href={`#${group}`} className="inline-flex min-h-11 items-center text-[0.9375rem] text-fg-muted hover:text-accent lg:min-h-9">
                  {t(`styleguide.sections.${group}`)}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="min-w-0">
          {/* ------------------------------------------------------------ brand */}
          <Block id="brand" title={t("styleguide.sections.brand")}>
            <div className="surface-dark flex flex-wrap items-end gap-8 rounded-2xl p-8">
              {[44, 64, 96, 160].map((size) => (
                <figure key={size} className="flex flex-col items-center gap-3">
                  <Logo size={size} alt={t("a11y.logoAlt")} />
                  <figcaption className="text-xs tabular-nums text-fg-subtle">{size}px</figcaption>
                </figure>
              ))}
            </div>
          </Block>

          {/* ------------------------------------------------------------ colours */}
          <Block id="colors" title={t("styleguide.sections.colors")}>
            <div className="grid gap-8">
              {ramps.map(({ ramp, swatches }) => (
                <div key={ramp}>
                  <Label>{ramp}</Label>
                  <ul className="grid grid-cols-3 gap-3 sm:grid-cols-4 xl:grid-cols-6">
                    {swatches.map(([name, hex]) => (
                      <li key={name} className="overflow-hidden rounded-lg border border-line bg-surface">
                        <div className="h-16" style={{ backgroundColor: hex }} />
                        <div className="px-3 py-2 text-xs">
                          <p className="font-semibold">{name.replace("color-", "")}</p>
                          <p className="font-mono text-fg-subtle">{hex}</p>
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>

            <div className="mt-12 grid gap-6 xl:grid-cols-2">
              {(["light", "dark"] as const).map((surface) => (
                <div key={surface} className={cn(surface === "dark" ? "surface-dark" : "surface-light", "rounded-2xl border border-line p-6")}>
                  <Label>{surface === "dark" ? t("styleguide.surfaceDark") : t("styleguide.surfaceLight")} — WCAG</Label>
                  <table className="w-full text-left text-sm">
                    <tbody className="divide-y divide-line">
                      {ratioRows(surface).map((row) => (
                        <tr key={`${row.fg}-${row.bg}`}>
                          <td className="py-2 pr-3 font-mono text-xs">
                            {row.fg} / {row.bg}
                          </td>
                          <td className="py-2 pr-3 text-fg-muted">{row.note}</td>
                          <td className="py-2 text-right font-semibold tabular-nums">
                            {row.ratio ? `${row.ratio.toFixed(2)}:1` : "—"}{" "}
                            <span className="text-fg-subtle">≥ {row.min}</span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ))}
            </div>
          </Block>

          {/* ------------------------------------------------------------ typography */}
          <Block id="typography" title={t("styleguide.sections.typography")}>
            <div className="grid gap-8">
              {[
                ["text-display · Fraunces", "font-display text-display font-medium"],
                ["text-h1 · Fraunces", "font-display text-h1 font-medium"],
                ["text-h2 · Fraunces", "font-display text-h2 font-medium"],
                ["text-h3 · Fraunces", "font-display text-h3 font-medium"],
                ["text-h4 · Onest 600", "text-h4 font-semibold"],
              ].map(([label, classes]) => (
                <div key={label}>
                  <Label>{label}</Label>
                  <p className={classes}>{t("styleguide.sampleTitle")} — Əə Ğğ Iı İi Öö Şş Çç Üü</p>
                </div>
              ))}
              <div>
                <Label>text-lead · Onest</Label>
                <p className="max-w-2xl text-lead text-fg-muted">{t("styleguide.sampleLongText")}</p>
              </div>
              <div>
                <Label>text-base · Onest</Label>
                <p className="max-w-2xl">{t("styleguide.sampleLongText")}</p>
              </div>
              <div>
                <Label>text-eyebrow</Label>
                <Eyebrow>{t("nav.paths")}</Eyebrow>
              </div>
            </div>
          </Block>

          {/* ------------------------------------------------------------ spacing, radii, shadows */}
          <Block id="spacing" title={t("styleguide.sections.spacing")}>
            <Label>radius</Label>
            <div className="flex flex-wrap gap-4">
              {/* Literal class names: Tailwind only generates classes it can find verbatim in source. */}
              {[
                ["sm", "rounded-sm"], ["md", "rounded-md"], ["lg", "rounded-lg"],
                ["xl", "rounded-xl"], ["2xl", "rounded-2xl"], ["full", "rounded-full"],
              ].map(([r, radius]) => (
                <div key={r} className={cn("grid size-20 place-items-center border border-line-strong bg-accent-soft text-xs font-semibold text-on-accent-soft", radius)}>
                  {r}
                </div>
              ))}
            </div>
            <div className="mt-10">
              <Label>shadow</Label>
              <div className="flex flex-wrap gap-6">
                {["shadow-xs", "shadow-sm", "shadow-md", "shadow-lg"].map((shadow) => (
                  <div key={shadow} className={cn("grid h-24 w-36 place-items-center rounded-xl bg-surface text-sm font-semibold", shadow)}>
                    {shadow}
                  </div>
                ))}
              </div>
            </div>
            <div className="mt-10">
              <Label>spacing (4px base) · section / gutter</Label>
              <div className="flex flex-col gap-2">
                {[1, 2, 3, 4, 6, 8, 12, 16].map((n) => (
                  <div key={n} className="flex items-center gap-4 text-xs tabular-nums text-fg-subtle">
                    <span className="w-16">{n} · {n * 4}px</span>
                    <span className="h-3 rounded-sm bg-accent" style={{ width: `${n * 4}px` }} />
                  </div>
                ))}
              </div>
            </div>
          </Block>

          {/* ------------------------------------------------------------ buttons */}
          <Block id="buttons" title={t("styleguide.sections.buttons")}>
            <div className="grid gap-6 xl:grid-cols-2">
              {(["light", "dark"] as const).map((surface) => (
                <div key={surface} className={cn(surface === "dark" ? "surface-dark" : "surface-light", "flex flex-col gap-5 rounded-2xl border border-line p-6")}>
                  <Label>{surface === "dark" ? t("styleguide.surfaceDark") : t("styleguide.surfaceLight")}</Label>
                  <div className="flex flex-wrap items-center gap-3">
                    <Button>{t("header.contactCta")}</Button>
                    <Button variant="secondary">{t("common.learnMore")}</Button>
                    <Button variant="ghost">{t("common.showMore")}</Button>
                  </div>
                  <div className="flex flex-wrap items-center gap-3">
                    <Button size="lg" icon={<Icon name="arrowRight" />}>{t("nav.paths")}</Button>
                    <Button loading loadingLabel={t("common.sending")}>{t("form.submit")}</Button>
                    <Button disabled>{t("form.submit")}</Button>
                  </div>
                  <div>
                    <a href="#buttons" className={buttonClasses({ variant: "secondary", fullWidth: true })}>
                      {t("footer.contactCta")}
                    </a>
                  </div>
                </div>
              ))}
            </div>
          </Block>

          {/* ------------------------------------------------------------ badges */}
          <Block id="badges" title={t("styleguide.sections.badges")}>
            <div className="flex flex-col gap-4">
              <div className="flex flex-wrap gap-2">
                {(["BEGINNER", "INTERMEDIATE", "ADVANCED"] as const).map((level) => (
                  <Badge key={level} tone="brand">{t(`enums.level.${level}`)}</Badge>
                ))}
              </div>
              <div className="flex flex-wrap gap-2">
                {(["IN_DEVELOPMENT", "ACTIVE", "COMPLETED"] as const).map((status) => (
                  <Badge key={status}>{t(`enums.projectStatus.${status}`)}</Badge>
                ))}
              </div>
              <div className="flex flex-wrap gap-2">
                {["Java", "Spring Boot", "PostgreSQL", "TypeScript", "Next.js"].map((tech) => (
                  <Badge key={tech} tone="outline">{tech}</Badge>
                ))}
              </div>
            </div>
          </Block>

          {/* ------------------------------------------------------------ cards */}
          <Block id="cards" title={t("styleguide.sections.cards")}>
            <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
              <Card interactive>
                <CardMedia />
                <CardBody>
                  <div className="flex flex-wrap gap-2">
                    <Badge tone="brand">{t("enums.level.BEGINNER")}</Badge>
                  </div>
                  <CardTitle>{t("styleguide.sampleTitle")}</CardTitle>
                  <p className="text-fg-muted">{t("styleguide.sampleText")}</p>
                </CardBody>
                <CardFooter>
                  <a href="#cards" className="inline-flex min-h-11 items-center gap-2 font-semibold text-accent">
                    {t("common.learnMore")} <Icon name="arrowRight" className="size-4" />
                  </a>
                </CardFooter>
              </Card>

              <Card>
                <CardBody className="items-start">
                  <Avatar name={t("styleguide.sampleName")} size="lg" />
                  <div>
                    <CardTitle as="h3" className="text-h4 font-display">{t("styleguide.sampleName")}</CardTitle>
                    <p className="mt-1 text-fg-muted">{t("styleguide.sampleRole")}</p>
                  </div>
                  <Badge>{t("enums.personCategory.MENTOR")}</Badge>
                </CardBody>
              </Card>

              <div className="surface-dark rounded-2xl p-3">
                <Card className="h-full">
                  <CardBody>
                    <Badge tone="brand">{t("enums.activityType.HACKATHON")}</Badge>
                    <CardTitle>{t("styleguide.sampleTitle")}</CardTitle>
                    <p className="text-fg-muted">{t("styleguide.sampleLongText")}</p>
                  </CardBody>
                </Card>
              </div>
            </div>
          </Block>

          {/* ------------------------------------------------------------ forms */}
          <Block id="forms" title={t("styleguide.sections.forms")}>
            <FormDemo />
          </Block>

          {/* ------------------------------------------------------------ feedback */}
          <Block id="feedback" title={t("styleguide.sections.feedback")}>
            <div className="grid gap-4">
              <Alert tone="info">{t("styleguide.infoMessage")}</Alert>
              <Alert tone="success">{t("styleguide.successMessage")}</Alert>
              <Alert tone="error">{t("styleguide.errorMessage")}</Alert>
            </div>
            <div className="mt-8 grid gap-6 md:grid-cols-2">
              <EmptyState message={t("status.empty")} />
              <EmptyState icon="alert" message={t("status.sectionUnavailable")} />
            </div>
          </Block>

          {/* ------------------------------------------------------------ disclosure */}
          <Block id="disclosure" title={t("styleguide.sections.disclosure")}>
            <DisclosureDemo />
          </Block>

          {/* ------------------------------------------------------------ dialog */}
          <Block id="dialog" title={t("styleguide.sections.dialog")}>
            <DialogDemo />
          </Block>

          {/* ------------------------------------------------------------ avatars */}
          <Block id="avatars" title={t("styleguide.sections.avatars")}>
            <div className="flex flex-wrap items-end gap-6">
              <Avatar name={t("styleguide.sampleName")} size="sm" />
              <Avatar name={t("styleguide.sampleName")} size="md" />
              <Avatar name={t("styleguide.sampleName")} size="lg" />
            </div>
          </Block>

          {/* ------------------------------------------------------------ mascot */}
          <Block id="mascot" title={t("styleguide.sections.mascot")}>
            <div className="surface-dark grid grid-cols-2 gap-6 rounded-xl p-6 md:grid-cols-4">
              {(["happy", "curious", "excited", "sleepy"] as const).map((expression) => (
                <figure key={expression} className="text-center">
                  <Firefly expression={expression} className="mx-auto size-32" />
                  <figcaption className="mt-2 text-sm text-fg-muted">{t(`styleguide.expressions.${expression}`)}</figcaption>
                </figure>
              ))}
            </div>
          </Block>

          {/* ------------------------------------------------------------ stickers */}
          <Block id="stickers" title={t("styleguide.sections.stickers")}>
            <div className="grid gap-6 md:grid-cols-2">
              {(["dark", "light"] as const).map((surface) => (
                <div key={surface} className={`${surface === "dark" ? "surface-dark" : "surface-light"} flex flex-wrap items-center gap-5 rounded-xl border border-line p-6`}>
                  {STICKERS.map((name) => (
                    <Sticker key={name} name={name} tone={surface === "dark" ? "lime" : "ink"} className="size-8" />
                  ))}
                  <StickerNote>{t("hero.lightNote")}</StickerNote>
                </div>
              ))}
            </div>
          </Block>
        </div>
      </Container>
    </PageShell>
  );
}
