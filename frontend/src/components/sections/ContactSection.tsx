import { useTranslations } from "next-intl";
import { Section } from "@/components/ui/Section";
import { ContactForm } from "./ContactForm";
import { accentRich } from "./shared";

const STEPS = ["send", "team", "reply"] as const;

/**
 * #contact (UX-WIREFRAMES §11) — the finale on the dark surface: intro and "what happens next" on the left (with a
 * resting spot for the firefly guide on wide screens), the form on a light paper card on the right.
 */
export function ContactSection({ index }: { index: number }) {
  const t = useTranslations("contact");
  return (
    <Section
      id="contact"
      eyebrow={t("eyebrow")}
      title={t.rich("title", { accent: accentRich })}
      surface="dark"
      index={index}
      sticker="cursor"
      className="contact"
    >
      <div className="grid gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
        <div className="flex flex-col gap-10">
          <p className="text-lead text-fg-muted">{t("intro")}</p>
          <div>
            <h3 className="text-eyebrow font-semibold uppercase text-fg-subtle">{t("stepsTitle")}</h3>
            <ol className="steps">
              {STEPS.map((step, i) => (
                <li key={step} className="steps__item">
                  <span className="steps__num" aria-hidden="true">
                    {i + 1}
                  </span>
                  <span>{t(`steps.${step}`)}</span>
                </li>
              ))}
            </ol>
          </div>
          {/* The global guide rests here while the contact section is on screen (wide screens only). */}
          <div className="contact__guide" data-mascot-anchor="contact" aria-hidden="true" />
        </div>
        <div className="surface-light contact__paper">
          <ContactForm />
        </div>
      </div>
    </Section>
  );
}
