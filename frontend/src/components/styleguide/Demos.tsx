"use client";

import { useState, type FormEvent } from "react";
import { useTranslations } from "next-intl";
import { Accordion } from "@/components/ui/Accordion";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { Dialog } from "@/components/ui/Dialog";
import { TextArea, TextField } from "@/components/ui/Field";
import { Tabs } from "@/components/ui/Tabs";

/** Interactive style-guide demos. All visible text comes from messages; samples are labelled as samples. */

export function DialogDemo() {
  const t = useTranslations();
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button variant="secondary" onClick={() => setOpen(true)}>
        {t("styleguide.openDialog")}
      </Button>
      <Dialog open={open} onClose={() => setOpen(false)} title={t("styleguide.dialogTitle")} closeLabel={t("a11y.close")}>
        <p className="text-fg-muted">{t("styleguide.sampleLongText")}</p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Button onClick={() => setOpen(false)}>{t("common.close")}</Button>
        </div>
      </Dialog>
    </>
  );
}

export function DisclosureDemo() {
  const t = useTranslations();
  return (
    <div className="grid gap-12 lg:grid-cols-2">
      <Accordion
        items={[1, 2, 3].map((n) => ({
          id: `q${n}`,
          title: `${t("styleguide.sampleQuestion")} ${n}`,
          content: <p>{t("styleguide.sampleLongText")}</p>,
        }))}
      />
      <Tabs
        label={t("nav.stories")}
        items={[
          { id: "activity", label: t("enums.storyCategory.ACTIVITY"), content: <p className="text-fg-muted">{t("styleguide.sampleText")}</p> },
          { id: "member", label: t("enums.storyCategory.MEMBER_STORY"), content: <p className="text-fg-muted">{t("styleguide.sampleLongText")}</p> },
        ]}
      />
    </div>
  );
}

/** Field states, plus a submit that demonstrates client-side "required" errors and the loading button. */
export function FormDemo() {
  const t = useTranslations();
  const [message, setMessage] = useState("");
  const [name, setName] = useState("");
  const [errors, setErrors] = useState<{ name?: string; message?: string }>({});
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const next = {
      name: name.trim() ? undefined : t("form.errors.required"),
      message: message.trim().length >= 10 ? undefined : t("form.errors.tooShort", { min: 10 }),
    };
    setErrors(next);
    setSent(false);
    if (next.name || next.message) return;
    setSending(true);
    // Demo only: nothing is sent anywhere.
    window.setTimeout(() => {
      setSending(false);
      setSent(true);
    }, 900);
  };

  const count = [errors.name, errors.message].filter(Boolean).length;

  return (
    <form noValidate onSubmit={submit} className="grid max-w-xl gap-6">
      {count > 0 && <Alert tone="error">{t("form.errors.summary", { count })}</Alert>}
      {sent && <Alert tone="success">{t("styleguide.successMessage")}</Alert>}
      <TextField label={t("form.fullName")} name="fullName" autoComplete="name" required value={name} onChange={(e) => setName(e.target.value)} error={errors.name} />
      <TextField label={t("form.email")} name="email" type="email" autoComplete="email" required defaultValue="not-an-email" error={t("form.errors.emailInvalid")} />
      <TextField label={t("form.subject")} name="subject" optionalLabel={t("form.optional")} hint={t("styleguide.sampleText")} />
      <TextArea
        label={t("form.message")}
        name="message"
        required
        maxLength={5000}
        showCount
        value={message}
        onChange={(e) => setMessage(e.target.value)}
        error={errors.message}
      />
      <div>
        <Button type="submit" size="lg" loading={sending} loadingLabel={t("common.sending")}>
          {t("form.submit")}
        </Button>
      </div>
    </form>
  );
}
