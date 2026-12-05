/**
 * Contact form rules, mirroring the approved server rules (ARCHITECTURE §11, API.md "Contact endpoint"):
 * full name 2–100, email valid and ≤ 254, subject 3–150 (line breaks removed), message 10–5000; all trimmed.
 * Lengths count Unicode code points, like the server and PostgreSQL `char_length()` (an emoji is 1, not 2).
 * Errors are codes in the server's `<field>.<reason>` format, so client and server errors share one translation
 * table. (The architecture names zod for this; six rules don't justify a new dependency.)
 */

export const CONTACT_FIELDS = ["fullName", "email", "subject", "message"] as const;
export type ContactField = (typeof CONTACT_FIELDS)[number];
export type ContactValues = Record<ContactField, string>;
export type ContactErrorReason = "required" | "invalid" | "tooShort" | "tooLong";
export type ContactErrors = Partial<Record<ContactField, ContactErrorReason>>;

export const CONTACT_LIMITS: Record<ContactField, { min: number; max: number }> = {
  fullName: { min: 2, max: 100 },
  email: { min: 3, max: 254 },
  subject: { min: 3, max: 150 },
  message: { min: 10, max: 5000 },
};

/** Length in Unicode code points (`"😀".length` is 2 UTF-16 units, but 1 character for the server). */
export function codePointLength(value: string): number {
  return Array.from(value).length;
}

// Pragmatic shape check (one @, no spaces, a dot in the domain); the server has the final say.
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Trims every field and strips line breaks from the subject, as the server does. */
export function normalizeContact(values: ContactValues): ContactValues {
  return {
    fullName: values.fullName.trim(),
    email: values.email.trim(),
    subject: values.subject.replace(/[\r\n]+/g, " ").trim(),
    message: values.message.trim(),
  };
}

export function validateContactField(field: ContactField, raw: string): ContactErrorReason | undefined {
  const value = field === "subject" ? raw.replace(/[\r\n]+/g, " ").trim() : raw.trim();
  if (!value) return "required";
  const { min, max } = CONTACT_LIMITS[field];
  const length = codePointLength(value);
  if (field === "email") return length > max || !EMAIL.test(value) ? "invalid" : undefined;
  if (length < min) return "tooShort";
  if (length > max) return "tooLong";
  return undefined;
}

export function validateContact(values: ContactValues): ContactErrors {
  const errors: ContactErrors = {};
  for (const field of CONTACT_FIELDS) {
    const reason = validateContactField(field, values[field]);
    if (reason) errors[field] = reason;
  }
  return errors;
}

/**
 * Reads the server's validation problem (`errors: [{ field, code }]`, codes like `email.invalid`) into the same
 * shape as client errors. Unknown fields are ignored; unknown reasons (e.g. a constraint name) become "invalid".
 */
export function parseServerErrors(body: unknown): ContactErrors {
  const errors: ContactErrors = {};
  const list = (body as { errors?: unknown } | null)?.errors;
  if (!Array.isArray(list)) return errors;
  for (const entry of list) {
    const { field, code } = (entry ?? {}) as { field?: unknown; code?: unknown };
    if (typeof field !== "string" || !(CONTACT_FIELDS as readonly string[]).includes(field)) continue;
    const reason = typeof code === "string" ? code.split(".").pop() : undefined;
    errors[field as ContactField] =
      reason === "required" || reason === "tooShort" || reason === "tooLong" || reason === "invalid" ? reason : "invalid";
  }
  return errors;
}
