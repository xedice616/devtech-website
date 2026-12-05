"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Alert } from "@/components/ui/Alert";
import { buttonClasses } from "@/components/ui/buttonStyles";
import { TextArea, TextField } from "@/components/ui/Field";
import { Icon } from "@/components/ui/Icon";
import { Spinner } from "@/components/ui/Spinner";
import { mascotSay } from "@/components/mascot/mascot-events";
import { sendContactMessage } from "@/lib/api/contact";
import {
  CONTACT_FIELDS,
  CONTACT_LIMITS,
  normalizeContact,
  validateContact,
  validateContactField,
  type ContactErrorReason,
  type ContactErrors,
  type ContactField,
  type ContactValues,
} from "@/lib/validation/contact";

type Phase = "idle" | "submitting" | "success";
type Banner = null | "rateLimited" | "failed";

const EMPTY: ContactValues = { fullName: "", email: "", subject: "", message: "" };

/**
 * Contact form (UX-WIREFRAMES §11). States: idle → client validation (on blur and on submit) → submitting
 * (read-only, "Sending…") → success panel on `202` only | field errors from the server (`400` codes) | rate
 * limited (`429`) | failure (anything else: server error, timeout, network or backend unreachable). Input is always preserved
 * on errors. Status changes are announced through a polite live region; the honeypot is hidden from everyone.
 * Links with `data-contact-subject` anywhere on the page pre-fill the subject (it stays editable).
 */
export function ContactForm() {
  const t = useTranslations();
  const locale = useLocale();
  const [values, setValues] = useState<ContactValues>(EMPTY);
  const [errors, setErrors] = useState<ContactErrors>({});
  const [phase, setPhase] = useState<Phase>("idle");
  const [banner, setBanner] = useState<Banner>(null);
  const [announcement, setAnnouncement] = useState("");
  const [prefilled, setPrefilled] = useState<string | null>(null);
  const honeypot = useRef<HTMLInputElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const successRef = useRef<HTMLHeadingElement>(null);
  const prefilledRef = useRef<string | null>(null);

  // Subject pre-fill from in-page links. A subject the visitor typed themselves is never overwritten.
  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      const link = (event.target as Element | null)?.closest?.<HTMLElement>("[data-contact-subject]");
      const subject = link?.dataset.contactSubject;
      if (!subject) return;
      setValues((current) => {
        if (current.subject && current.subject !== prefilledRef.current) return current;
        prefilledRef.current = subject;
        return { ...current, subject };
      });
      setPrefilled(subject);
      setErrors((current) => ({ ...current, subject: undefined }));
      setPhase((current) => (current === "success" ? "idle" : current));
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  useEffect(() => {
    if (phase === "success") successRef.current?.focus();
  }, [phase]);

  const message = (field: ContactField, reason: ContactErrorReason | undefined) => {
    if (!reason) return undefined;
    const { min, max } = CONTACT_LIMITS[field];
    if (field === "email" && reason === "invalid") return t("form.errors.emailInvalid");
    if (reason === "tooShort") return t("form.errors.tooShort", { min });
    if (reason === "tooLong") return t("form.errors.tooLong", { max });
    return t(`form.errors.${reason}`);
  };

  const update = (field: ContactField, value: string) => {
    setValues((current) => ({ ...current, [field]: value }));
    // Once a field shows an error, re-check it while typing so the message disappears as soon as it's fixed.
    if (errors[field]) setErrors((current) => ({ ...current, [field]: validateContactField(field, value) }));
  };

  const blur = (field: ContactField) => {
    if (values[field]) setErrors((current) => ({ ...current, [field]: validateContactField(field, values[field]) }));
  };

  const focusFirstInvalid = (found: ContactErrors) => {
    const first = CONTACT_FIELDS.find((field) => found[field]);
    if (first) formRef.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
  };

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (phase === "submitting") return;
    setBanner(null);
    const found = validateContact(values);
    setErrors(found);
    const count = Object.keys(found).length;
    if (count > 0) {
      setAnnouncement(t("form.errors.summary", { count }));
      focusFirstInvalid(found);
      return;
    }

    setPhase("submitting");
    setAnnouncement(t("contact.sending"));
    const outcome = await sendContactMessage({ ...normalizeContact(values), locale, website: honeypot.current?.value ?? "" });

    if (outcome.kind === "accepted") {
      setPhase("success");
      setAnnouncement(t("contact.successBody"));
      setValues(EMPTY);
      prefilledRef.current = null;
      setPrefilled(null);
      mascotSay("sent", "excited");
      return;
    }
    setPhase("idle");
    if (outcome.kind === "invalid") {
      setErrors(outcome.errors);
      setAnnouncement(t("form.errors.summary", { count: Object.keys(outcome.errors).length }));
      focusFirstInvalid(outcome.errors);
    } else {
      setBanner(outcome.kind);
      setAnnouncement("");
    }
  };

  const submitting = phase === "submitting";

  return (
    <div className="contact-card">
      <p className="sr-only" role="status" aria-live="polite">
        {announcement}
      </p>

      {phase === "success" ? (
        <div className="contact-success">
          <span className="contact-success__icon" aria-hidden="true">
            <Icon name="check" className="size-7" />
          </span>
          <h3 ref={successRef} tabIndex={-1} className="font-display text-h3 font-medium outline-none">
            {t("contact.successTitle")}
          </h3>
          <p className="text-fg-muted">{t("contact.successBody")}</p>
          <button type="button" className={buttonClasses({ variant: "secondary" })} onClick={() => setPhase("idle")}>
            {t("contact.sendAnother")}
          </button>
        </div>
      ) : (
        <form ref={formRef} noValidate onSubmit={onSubmit} className="flex flex-col gap-6" aria-labelledby="contact-form-title">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h3 id="contact-form-title" className="font-display text-h3 font-medium">
              {t("contact.formTitle")}
            </h3>
            <p className="text-sm text-fg-subtle">{t("contact.requiredNote")}</p>
          </div>

          {banner && (
            <Alert tone="error">{banner === "rateLimited" ? t("contact.rateLimited") : t("contact.failed")}</Alert>
          )}

          <div className="grid gap-6 sm:grid-cols-2">
            <TextField
              name="fullName"
              label={t("form.fullName")}
              required
              autoComplete="name"
              maxLength={CONTACT_LIMITS.fullName.max}
              value={values.fullName}
              readOnly={submitting}
              error={message("fullName", errors.fullName)}
              onChange={(e) => update("fullName", e.target.value)}
              onBlur={() => blur("fullName")}
            />
            <TextField
              name="email"
              type="email"
              label={t("form.email")}
              required
              autoComplete="email"
              inputMode="email"
              maxLength={CONTACT_LIMITS.email.max}
              value={values.email}
              readOnly={submitting}
              error={message("email", errors.email)}
              onChange={(e) => update("email", e.target.value)}
              onBlur={() => blur("email")}
            />
          </div>
          <TextField
            name="subject"
            label={t("form.subject")}
            required
            maxLength={CONTACT_LIMITS.subject.max}
            value={values.subject}
            readOnly={submitting}
            hint={prefilled && values.subject === prefilled ? t("contact.subjectPrefilled") : undefined}
            error={message("subject", errors.subject)}
            onChange={(e) => update("subject", e.target.value)}
            onBlur={() => blur("subject")}
          />
          <TextArea
            name="message"
            label={t("form.message")}
            required
            rows={6}
            showCount
            maxLength={CONTACT_LIMITS.message.max}
            value={values.message}
            readOnly={submitting}
            error={message("message", errors.message)}
            onChange={(e) => update("message", e.target.value)}
            onBlur={() => blur("message")}
          />

          {/* Honeypot (API.md): invisible, unfocusable and not announced; bots that fill it are silently discarded. */}
          <div aria-hidden="true" className="honeypot">
            <label>
              {t("contact.honeypot")}
              <input ref={honeypot} type="text" name="website" tabIndex={-1} autoComplete="off" defaultValue="" />
            </label>
          </div>

          <button
            type="submit"
            className={buttonClasses({ size: "lg", className: "w-full sm:w-auto sm:self-start" })}
            disabled={submitting}
            aria-busy={submitting || undefined}
            data-mascot-react="excited"
          >
            {submitting ? (
              <>
                <Spinner className="size-4.5" />
                {t("contact.sending")}
              </>
            ) : (
              <>
                {t("contact.submit")}
                <Icon name="send" className="size-4.5" />
              </>
            )}
          </button>
        </form>
      )}
    </div>
  );
}
