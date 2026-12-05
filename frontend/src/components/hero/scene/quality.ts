/**
 * Decides how much of the 3D experience a device gets. Pure — unit-tested.
 *
 * - "full":  desktop/laptop with a precise pointer → dense light field, cursor interaction, camera parallax.
 * - "lite":  touch devices and narrow screens → fewer lights, lower pixel ratio, tap ripple, no hover field.
 * - "still": prefers-reduced-motion → the field rendered once, no animation loop.
 * - "none":  no WebGL, Save-Data, or very constrained hardware → a static CSS night sky (no three.js download).
 */
export type SceneQuality = "full" | "lite" | "still" | "none";

export interface DeviceSignals {
  webgl: boolean;
  reducedMotion: boolean;
  finePointer: boolean;
  viewportWidth: number;
  saveData?: boolean;
  /** navigator.hardwareConcurrency, if known. */
  cores?: number;
  /** navigator.deviceMemory (GB), if known. */
  memory?: number;
}

export function chooseQuality(s: DeviceSignals): SceneQuality {
  if (!s.webgl || s.saveData) return "none";
  if ((s.cores !== undefined && s.cores < 3) || (s.memory !== undefined && s.memory < 2)) return "none";
  if (s.reducedMotion) return "still";
  if (!s.finePointer || s.viewportWidth < 768) return "lite";
  return "full";
}

export interface QualitySettings {
  /** Number of lights in the field. */
  lights: number;
  /** Base light size in world units. */
  lightSize: number;
  maxPixelRatio: number;
  pointerField: boolean;
  animate: boolean;
}

export const QUALITY_SETTINGS: Record<Exclude<SceneQuality, "none">, QualitySettings> = {
  full: { lights: 2600, lightSize: 0.12, maxPixelRatio: 1.75, pointerField: true, animate: true },
  lite: { lights: 1100, lightSize: 0.15, maxPixelRatio: 1.5, pointerField: false, animate: true },
  still: { lights: 1600, lightSize: 0.12, maxPixelRatio: 1.5, pointerField: false, animate: false },
};

/** Deterministic pseudo-random numbers (mulberry32), so the composition is identical on every visit. */
export function seededRandom(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Progress of the hero's scroll "dive": 0 while the hero fills the screen, 1 when its pinned stage ends. */
export function diveProgress(sectionTop: number, sectionHeight: number, stageHeight: number): number {
  const travel = sectionHeight - stageHeight;
  if (travel <= 0) return 0;
  return Math.min(1, Math.max(0, -sectionTop / travel));
}
