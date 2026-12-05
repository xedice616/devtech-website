import { useLocale, useTranslations } from "next-intl";
import { PageShell } from "@/components/layout/PageShell";
import { buttonClasses } from "@/components/ui/buttonStyles";
import { Container } from "@/components/ui/Container";

export default function LocaleNotFound() {
  const t = useTranslations("notFound");
  const home = `/${useLocale()}`;
  return (
    <PageShell homeHref={home}>
      <Container width="narrow" className="py-(--spacing-section)">
        <p className="font-display text-display font-medium text-accent">404</p>
        <h1 className="mt-4 font-display text-h1 font-medium">{t("title")}</h1>
        <p className="mt-4 text-lead text-fg-muted">{t("body")}</p>
        <a href={home} className={buttonClasses({ size: "lg", className: "mt-8" })}>
          {t("back")}
        </a>
      </Container>
    </PageShell>
  );
}
