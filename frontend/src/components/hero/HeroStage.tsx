"use client";

import { useEffect, useRef, type ReactNode } from "react";
import type { LightField } from "./scene/createLightField";
import { chooseQuality, diveProgress, type SceneQuality } from "./scene/quality";

function detectWebgl(): boolean {
  try {
    const canvas = document.createElement("canvas");
    return Boolean(canvas.getContext("webgl2") ?? canvas.getContext("webgl"));
  } catch {
    return false;
  }
}

function detectQuality(): SceneQuality {
  const nav = navigator as Navigator & { connection?: { saveData?: boolean }; deviceMemory?: number };
  return chooseQuality({
    webgl: detectWebgl(),
    reducedMotion: window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    finePointer: window.matchMedia("(pointer: fine)").matches,
    viewportWidth: window.innerWidth,
    saveData: nav.connection?.saveData,
    cores: nav.hardwareConcurrency || undefined,
    memory: nav.deviceMemory,
  });
}

/**
 * The hero's pinned stage and its 3D scene. Server-rendered content (headline, CTAs, static fallback) is passed
 * in; this component only adds behaviour:
 * - picks a quality level, and lazy-loads three.js + the light field only when the device gets WebGL (`quality.ts`);
 * - publishes the scroll "dive" progress as `--p` on the section (drives the CSS exit of the text and the veil)
 *   and to the scene;
 * - CTA hover/focus (`[data-hero-energy]`) energises the structure;
 * - pauses rendering off-screen / in hidden tabs, disposes everything on unmount, falls back on any failure.
 * State is exposed as data attributes (`data-scene`, `data-motion`) so styling stays in CSS.
 */
export function HeroStage({ labelledBy, fallback, children }: { labelledBy: string; fallback: ReactNode; children: ReactNode }) {
  const sectionRef = useRef<HTMLElement>(null);
  const sceneRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    const container = sceneRef.current;
    if (!section || !container || typeof window.matchMedia !== "function") return;

    const quality = detectQuality();
    const motion = quality === "full" || quality === "lite";
    section.dataset.quality = quality;
    section.dataset.motion = motion ? "on" : "off";

    let field: LightField | null = null;
    let cancelled = false;
    let visible = true;
    const fail = () => {
      section.dataset.scene = "fallback";
      field?.dispose();
      field = null;
    };

    // Scroll dive (only with motion; under reduced motion the section is not pinned at all).
    let frame = 0;
    const stage = section.firstElementChild as HTMLElement | null;
    const updateProgress = () => {
      frame = 0;
      const rect = section.getBoundingClientRect();
      const pinnedAt = stage ? parseFloat(getComputedStyle(stage).top) || 0 : 0; // the sticky offset (header height)
      const p = diveProgress(rect.top - pinnedAt, rect.height, stage?.offsetHeight ?? window.innerHeight);
      section.style.setProperty("--p", p.toFixed(4));
      field?.setProgress(p);
    };
    const onScroll = () => {
      if (!frame) frame = window.requestAnimationFrame(updateProgress);
    };
    if (window.matchMedia("(prefers-reduced-motion: no-preference)").matches) {
      window.addEventListener("scroll", onScroll, { passive: true });
      window.addEventListener("resize", onScroll, { passive: true });
      updateProgress();
    }

    // CTA energy.
    const energisers = Array.from(section.querySelectorAll<HTMLElement>("[data-hero-energy]"));
    const energyOn = () => field?.setEnergy(true);
    const energyOff = () => field?.setEnergy(false);
    for (const el of energisers) {
      el.addEventListener("pointerenter", energyOn);
      el.addEventListener("pointerleave", energyOff);
      el.addEventListener("focus", energyOn);
      el.addEventListener("blur", energyOff);
    }

    // Visibility → run / pause.
    const sync = () => field?.setRunning(visible && document.visibilityState === "visible");
    const observer = new IntersectionObserver(([entry]) => {
      visible = Boolean(entry?.isIntersecting);
      sync();
    });
    observer.observe(section);
    document.addEventListener("visibilitychange", sync);

    if (quality === "none") {
      section.dataset.scene = "fallback";
    } else {
      section.dataset.scene = "loading";
      import("./scene/createLightField")
        .then(({ createLightField }) =>
          createLightField({
            container,
            interactionTarget: section,
            anchor: section.querySelector<HTMLElement>('[data-mascot-anchor="home"]'),
            quality,
            onReady: () => {
              if (!cancelled) section.dataset.scene = "ready";
            },
            onFail: fail,
          }),
        )
        .then((created) => {
          if (cancelled) return created.dispose();
          field = created;
          updateProgress();
          sync();
        })
        .catch(fail);
    }

    return () => {
      cancelled = true;
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frame) window.cancelAnimationFrame(frame);
      for (const el of energisers) {
        el.removeEventListener("pointerenter", energyOn);
        el.removeEventListener("pointerleave", energyOff);
        el.removeEventListener("focus", energyOn);
        el.removeEventListener("blur", energyOff);
      }
      observer.disconnect();
      document.removeEventListener("visibilitychange", sync);
      field?.dispose();
      field = null;
    };
  }, []);

  return (
    <section ref={sectionRef} id="home" aria-labelledby={labelledBy} className="hero surface-dark" data-scene="static">
      <div className="hero__stage">
        <div ref={sceneRef} className="hero-scene" aria-hidden="true">
          {fallback}
        </div>
        <div className="hero__scrim" aria-hidden="true" />
        {children}
        <div className="hero__veil" aria-hidden="true" />
      </div>
    </section>
  );
}
