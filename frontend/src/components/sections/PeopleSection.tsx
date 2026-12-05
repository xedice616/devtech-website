import { useLocale, useTranslations } from "next-intl";
import { Avatar } from "@/components/ui/Avatar";
import { Badge } from "@/components/ui/Badge";
import { Icon, type IconName } from "@/components/ui/Icon";
import { Section, type SectionSurface } from "@/components/ui/Section";
import type { StickerName } from "@/components/stickers/Sticker";
import type { ApiResult, Person } from "@/lib/api/types";
import { cn } from "@/lib/cn";
import { ContactLink, ExternalLink, SectionEmpty, SectionUnavailable } from "./shared";

type Variant = "team" | "mentors";

const LINKS: { field: "linkedinUrl" | "githubUrl" | "websiteUrl"; icon: IconName; label: "linkedin" | "github" | "website" }[] = [
  { field: "linkedinUrl", icon: "linkedin", label: "linkedin" },
  { field: "githubUrl", icon: "github", label: "github" },
  { field: "websiteUrl", icon: "globe", label: "website" },
];

/**
 * #team and #mentors (UX-WIREFRAMES §6): the same person card; mentors add a category badge (Mentor / Speaker —
 * `person.category` is single-valued) and the organisation. Link icons appear only when the URL exists; the bio
 * opens in place (native <details>). No photo → initials, never a stock face.
 */
export function PeopleSection({
  variant,
  result,
  index,
  surface,
  sticker,
}: {
  variant: Variant;
  result: ApiResult<Person[]>;
  index: number;
  surface: SectionSurface;
  sticker: StickerName;
}) {
  const t = useTranslations(variant);
  return (
    <Section
      id={variant}
      eyebrow={t("eyebrow")}
      title={t("title")}
      intro={t("intro")}
      surface={surface}
      index={index}
      sticker={sticker}
      action={
        variant === "mentors" ? (
          <ContactLink subject={t("subject")} mascotSay="mentorCta">
            {t("cta")}
          </ContactLink>
        ) : undefined
      }
    >
      {!result.ok ? (
        <SectionUnavailable />
      ) : result.data.length === 0 ? (
        <SectionEmpty message={t("empty")} />
      ) : (
        <ul className={cn("people", variant === "mentors" && "people--mentors")}>
          {result.data.map((person) => (
            <li key={person.slug}>
              <PersonCard person={person} showCategory={variant === "mentors"} />
            </li>
          ))}
        </ul>
      )}
    </Section>
  );
}

function PersonCard({ person, showCategory }: { person: Person; showCategory: boolean }) {
  const t = useTranslations();
  const pageLocale = useLocale();
  const links = LINKS.filter(({ field }) => person[field]);
  return (
    <article className="person" lang={person.locale !== pageLocale ? person.locale : undefined}>
      <div className="person__photo">
        <Avatar name={person.fullName} src={person.photoUrl} size="lg" className="person__avatar" />
      </div>
      {showCategory && (
        <Badge tone="brand" className="person__badge">
          {t(`enums.personCategory.${person.category}`)}
        </Badge>
      )}
      <h3 className="person__name">{person.fullName}</h3>
      <p className="person__role">{person.roleTitle}</p>
      {showCategory && person.organization && <p className="person__org">{person.organization}</p>}

      {links.length > 0 && (
        <ul className="person__links">
          {links.map(({ field, icon, label }) => (
            <li key={field}>
              <ExternalLink href={person[field]!} label={t(`people.${label}`, { name: person.fullName })} className="icon-link">
                <Icon name={icon} className="size-4.5" />
              </ExternalLink>
            </li>
          ))}
        </ul>
      )}

      {person.bio && (
        <details className="person__bio">
          <summary>
            <span>{t("people.bio", { name: person.fullName })}</span>
            <Icon name="chevronDown" className="person__bio-icon size-4" />
          </summary>
          <p>{person.bio}</p>
        </details>
      )}
    </article>
  );
}
