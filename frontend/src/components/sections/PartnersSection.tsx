import Image from "next/image";
import { useLocale, useTranslations } from "next-intl";
import { buttonClasses } from "@/components/ui/buttonStyles";
import { Section } from "@/components/ui/Section";
import type { ApiResult, Partner, PartnerTier } from "@/lib/api/types";
import { cn } from "@/lib/cn";
import { isExternalImage } from "@/lib/images";
import { ContactLink, ExternalLink, SectionEmpty, SectionUnavailable } from "./shared";

const TIERS: PartnerTier[] = ["STRATEGIC", "PARTNER", "SUPPORTER"];

/**
 * #partners (UX-WIREFRAMES §9): partners grouped by tier, strategic partners on larger tiles. A tier without
 * partners is not shown; with no partners at all the section shows an invitation instead. Without a logo the
 * tile shows the name as text (no invented artwork). Logos link to the partner's site in a new tab.
 */
export function PartnersSection({ result, index }: { result: ApiResult<Partner[]>; index: number }) {
  const t = useTranslations("partners");
  return (
    <Section
      id="partners"
      eyebrow={t("eyebrow")}
      title={t("title")}
      intro={t("intro")}
      surface="subtle"
      index={index}
      sticker="rays"
      action={
        result.ok && result.data.length > 0 ? (
          <ContactLink subject={t("subject")} mascotSay="partnerCta">
            {t("cta")}
          </ContactLink>
        ) : undefined
      }
    >
      {!result.ok ? (
        <SectionUnavailable />
      ) : result.data.length === 0 ? (
        <SectionEmpty
          message={t("empty")}
          action={
            <a href="#contact" data-contact-subject={t("subject")} className={buttonClasses()}>
              {t("emptyCta")}
            </a>
          }
        />
      ) : (
        <div className="flex flex-col gap-12">
          {TIERS.map((tier) => {
            const partners = result.data.filter((p) => p.tier === tier);
            if (partners.length === 0) return null;
            return (
              <div key={tier}>
                <h3 className="tier__title">{t(`tiers.${tier}`)}</h3>
                <ul className={cn("tier", tier === "STRATEGIC" && "tier--strategic")}>
                  {partners.map((partner) => (
                    <li key={partner.slug}>
                      <PartnerTile partner={partner} />
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>
      )}
    </Section>
  );
}

function PartnerTile({ partner }: { partner: Partner }) {
  const t = useTranslations("partners");
  const pageLocale = useLocale();
  const face = partner.logoUrl ? (
    <span className="partner__logo">
      <Image src={partner.logoUrl} alt={partner.name} fill unoptimized={isExternalImage(partner.logoUrl)} sizes="240px" className="object-contain" />
    </span>
  ) : (
    <span className="partner__name">{partner.name}</span>
  );
  return (
    <div className="partner" lang={partner.locale !== pageLocale ? partner.locale : undefined}>
      {partner.websiteUrl ? (
        <ExternalLink href={partner.websiteUrl} label={t("visit", { name: partner.name })} className="partner__face partner__face--link">
          {face}
        </ExternalLink>
      ) : (
        <div className="partner__face">{face}</div>
      )}
      {partner.description && <p className="partner__desc">{partner.description}</p>}
    </div>
  );
}
