/** Date helpers for API dates (`yyyy-mm-dd`, no time zone). Dates are read and formatted in UTC so a calendar
 * date never shifts by a day with the server's or visitor's time zone. */

/** English uses day-month-year order (en-GB), like Azerbaijani, so both languages read the same way. */
function intlLocale(locale: string): string {
  return locale === "en" ? "en-GB" : locale;
}

function parseIsoDate(iso: string): Date | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return null;
  const date = new Date(`${iso}T00:00:00Z`);
  return Number.isNaN(date.getTime()) ? null : date;
}

/** "15 October 2026" / "15 oktyabr 2026". Returns null for a missing or malformed date. */
export function formatDate(iso: string | null | undefined, locale: string): string | null {
  const date = iso ? parseIsoDate(iso) : null;
  if (!date) return null;
  return new Intl.DateTimeFormat(intlLocale(locale), { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(date);
}

/** Parts for a calendar-style date block: day number, short month, year. */
export function dateParts(iso: string | null | undefined, locale: string): { day: string; month: string; year: string } | null {
  const date = iso ? parseIsoDate(iso) : null;
  if (!date) return null;
  const part = (options: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat(intlLocale(locale), { ...options, timeZone: "UTC" }).format(date);
  return { day: part({ day: "numeric" }), month: part({ month: "short" }), year: part({ year: "numeric" }) };
}

/** Today as `yyyy-mm-dd` in UTC. */
export function todayIso(now: Date = new Date()): string {
  return now.toISOString().slice(0, 10);
}

/** An activity is "Upcoming" when its date is after today (PRODUCT-STRATEGY §7.4). ISO dates compare as strings. */
export function isUpcoming(iso: string | null | undefined, today: string): boolean {
  return Boolean(iso && parseIsoDate(iso) && iso > today);
}
