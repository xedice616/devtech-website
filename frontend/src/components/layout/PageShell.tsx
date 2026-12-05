import type { ReactNode } from "react";
import type { SectionId } from "@/config/sections";
import { ActiveSectionProvider } from "./ActiveSection";
import { Footer } from "./Footer";
import { Header } from "./Header";
import { SkipLink } from "./SkipLink";

/**
 * Page frame: skip link → header → <main id="main"> → footer. On the landing page (`sectionIds` given) navigation
 * uses in-page anchors and tracks the active section; elsewhere links point back to the landing page.
 */
export function PageShell({ homeHref, sectionIds, children }: {
  homeHref: string;
  sectionIds?: readonly SectionId[];
  children: ReactNode;
}) {
  const onLanding = Boolean(sectionIds?.length);
  return (
    <ActiveSectionProvider sectionIds={sectionIds ?? []}>
      <SkipLink />
      <Header homeHref={homeHref} sectionLinks={onLanding} />
      <main id="main" tabIndex={-1} className="outline-none">
        {children}
      </main>
      <Footer homeHref={homeHref} sectionLinks={onLanding} />
    </ActiveSectionProvider>
  );
}
