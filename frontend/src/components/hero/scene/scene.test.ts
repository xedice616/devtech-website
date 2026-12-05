import { describe, expect, it } from "vitest";
import { chooseQuality, diveProgress, QUALITY_SETTINGS, seededRandom } from "./quality";

describe("seededRandom", () => {
  it("is deterministic and in [0, 1)", () => {
    const a = seededRandom(7);
    const b = seededRandom(7);
    const values = Array.from({ length: 50 }, () => a());
    expect(values).toEqual(Array.from({ length: 50 }, () => b()));
    expect(values.every((v) => v >= 0 && v < 1)).toBe(true);
  });
});

describe("chooseQuality", () => {
  const desktop = { webgl: true, reducedMotion: false, finePointer: true, viewportWidth: 1440 };

  it("gives desktops the full scene and touch/narrow screens the lite one", () => {
    expect(chooseQuality(desktop)).toBe("full");
    expect(chooseQuality({ ...desktop, finePointer: false })).toBe("lite");
    expect(chooseQuality({ ...desktop, viewportWidth: 600 })).toBe("lite");
  });

  it("renders a still frame under reduced motion", () => {
    expect(chooseQuality({ ...desktop, reducedMotion: true })).toBe("still");
    expect(QUALITY_SETTINGS.still.animate).toBe(false);
  });

  it("falls back to the static composition without WebGL, with Save-Data or on constrained hardware", () => {
    expect(chooseQuality({ ...desktop, webgl: false })).toBe("none");
    expect(chooseQuality({ ...desktop, saveData: true })).toBe("none");
    expect(chooseQuality({ ...desktop, cores: 2 })).toBe("none");
    expect(chooseQuality({ ...desktop, memory: 1 })).toBe("none");
  });

  it("lite is lighter than full", () => {
    expect(QUALITY_SETTINGS.lite.lights).toBeLessThan(QUALITY_SETTINGS.full.lights);
    expect(QUALITY_SETTINGS.lite.maxPixelRatio).toBeLessThan(QUALITY_SETTINGS.full.maxPixelRatio);
    expect(QUALITY_SETTINGS.lite.pointerField).toBe(false);
  });
});

describe("diveProgress", () => {
  it("runs from 0 to 1 across the pinned scroll distance and clamps", () => {
    expect(diveProgress(0, 2000, 1000)).toBe(0);
    expect(diveProgress(-500, 2000, 1000)).toBe(0.5);
    expect(diveProgress(-1500, 2000, 1000)).toBe(1);
    expect(diveProgress(200, 2000, 1000)).toBe(0);
    expect(diveProgress(-100, 1000, 1000)).toBe(0); // not pinned (reduced motion)
  });
});
