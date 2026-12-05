import type { ReactNode } from "react";
import type { SectionId } from "@/config/sections";
import { MascotGuide } from "@/components/mascot/MascotGuide";
import type { MascotScene } from "@/components/mascot/mascot-logic";
import { ActiveSectionProvider } from "./ActiveSection";
import { Footer } from "./Footer";
import { Header } from "./Header";
import { SkipLink } from "./SkipLink";

/**
 * Page frame: skip link → header → <main id="main"> → footer → the global firefly guide (last in tab order). On the landing page (`sectionIds` given) navigation
 * uses in-page anchors and tracks the active section; elsewhere links point back to the landing page.
 */
export function PageShell({ homeHref, sectionIds, mascot = "home", children }: {
  homeHref: string;
  sectionIds?: readonly SectionId[];
  /** Which scene the global firefly guide is in (it lives here, once, for every route). */
  mascot?: MascotScene;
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
      <MascotGuide scene={mascot} />
    </ActiveSectionProvider>
  );
}
