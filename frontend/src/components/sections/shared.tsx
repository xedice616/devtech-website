import type { MouseEventHandler, ReactNode } from "react";
import { useTranslations } from "next-intl";
import { Sticker } from "@/components/stickers/Sticker";
import { EmptyState } from "@/components/ui/EmptyState";
import { Icon } from "@/components/ui/Icon";
import { cn } from "@/lib/cn";

/** Renders `<accent>…</accent>` in a section title as the italic display accent (same idea as the hero). */
export function accentRich(chunks: ReactNode) {
  return <em className="section-accent">{chunks}</em>;
}

/** A section whose request failed: neutral message, the rest of the page is unaffected (INFORMATION-ARCHITECTURE §7). */
export function SectionUnavailable() {
  const t = useTranslations("status");
  return <EmptyState icon="info" message={t("sectionUnavailable")} className="section-empty" />;
}

/** Honest empty state with an optional contact action; the section itself always stays so its anchor works. */
export function SectionEmpty({ message, action }: { message: ReactNode; action?: ReactNode }) {
  return <EmptyState message={message} action={action} className="section-empty" />;
}

/**
 * In-page link to #contact. `subject` pre-fills the form's subject on the client only (INFORMATION-ARCHITECTURE
 * §3.4); the contact form listens for clicks on `[data-contact-subject]`, and the subject stays editable.
 */
export function ContactLink({
  children,
  subject,
  className,
  mascotSay,
  onClick,
}: {
  children: ReactNode;
  subject?: string;
  className?: string;
  mascotSay?: string;
  onClick?: MouseEventHandler<HTMLAnchorElement>;
}) {
  return (
    <a
      href="#contact"
      onClick={onClick}
      data-contact-subject={subject}
      data-mascot-react={mascotSay ? "excited" : undefined}
      data-mascot-say={mascotSay}
      className={cn("contact-link group", className)}
    >
      <span>{children}</span>
      <Icon name="arrowRight" className="size-4 transition-transform duration-(--duration-fast) group-hover:translate-x-1" />
    </a>
  );
}

/** External link: new tab, marked visually and for screen readers. */
export function ExternalLink({
  href,
  children,
  className,
  label,
}: {
  href: string;
  children: ReactNode;
  className?: string;
  /** Accessible name when the visible content is an icon. */
  label?: string;
}) {
  const t = useTranslations("a11y");
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className={className} aria-label={label ? `${label} ${t("opensInNewTab")}` : undefined}>
      {children}
      {!label && <span className="sr-only"> {t("opensInNewTab")}</span>}
    </a>
  );
}

/** Small hand-written annotation with an arrow (decorative). */
export function Annotation({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <span aria-hidden="true" className={cn("annotation", className)}>
      <span className="annotation__text">{children}</span>
      <Sticker name="arrow" tone="lime" className="annotation__arrow" />
    </span>
  );
}
