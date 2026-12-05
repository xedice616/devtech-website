import { getTranslations } from "next-intl/server";

/** First focusable element on every page; visible only when focused (UX-WIREFRAMES §2). */
export async function SkipLink({ targetId = "main" }: { targetId?: string }) {
  const t = await getTranslations("a11y");
  return (
    <a
      href={`#${targetId}`}
      className="surface-light fixed left-4 top-3 z-[60] -translate-y-24 rounded-full bg-primary px-5 py-3 font-semibold text-on-primary shadow-lg transition-transform focus-visible:translate-y-0"
    >
      {t("skipToContent")}
    </a>
  );
}
