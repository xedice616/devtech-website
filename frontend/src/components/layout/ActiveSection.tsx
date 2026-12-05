"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import type { SectionId } from "@/config/sections";

const ActiveSectionContext = createContext<SectionId | null>(null);

/** The section currently in view (null on pages without sections, e.g. the style guide or 404). */
export function useActiveSection(): SectionId | null {
  return useContext(ActiveSectionContext);
}

/**
 * Tracks which section is in view with one IntersectionObserver and keeps the URL hash in sync via
 * history.replaceState (no history entries, no scroll jump). The hash is what the language switcher carries
 * to the other locale (ARCHITECTURE §5 "Language switch preserves position").
 */
export function ActiveSectionProvider({ sectionIds, children }: { sectionIds: readonly SectionId[]; children: ReactNode }) {
  const [active, setActive] = useState<SectionId | null>(null);

  useEffect(() => {
    const elements = sectionIds
      .map((id) => document.getElementById(id))
      .filter((element): element is HTMLElement => element !== null);
    if (elements.length === 0 || typeof IntersectionObserver === "undefined") return;

    const visible = new Map<string, number>();
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) visible.set(entry.target.id, entry.boundingClientRect.top);
          else visible.delete(entry.target.id);
        }
        // The top-most section that crosses the reading line wins.
        const current = elements.find((element) => visible.has(element.id))?.id as SectionId | undefined;
        if (!current) return;
        setActive(current);
        const hash = current === sectionIds[0] ? "" : `#${current}`;
        if (window.location.hash !== hash) {
          window.history.replaceState(window.history.state, "", `${window.location.pathname}${window.location.search}${hash}`);
        }
      },
      // A thin band ~35% from the top of the viewport acts as the "reading line".
      { rootMargin: "-35% 0px -60% 0px", threshold: 0 },
    );
    elements.forEach((element) => observer.observe(element));
    return () => observer.disconnect();
  }, [sectionIds]);

  return <ActiveSectionContext.Provider value={active}>{children}</ActiveSectionContext.Provider>;
}
