import { describe, expect, it } from "vitest";
import { HEADER_SECTIONS, SECTIONS } from "@/config/sections";
import az from "../messages/az.json";
import en from "../messages/en.json";

type Tree = { [key: string]: string | Tree };

function flatten(tree: Tree, prefix = ""): Record<string, string> {
  return Object.entries(tree).reduce<Record<string, string>>((acc, [key, value]) => {
    const path = prefix ? `${prefix}.${key}` : key;
    return typeof value === "string" ? { ...acc, [path]: value } : { ...acc, ...flatten(value, path) };
  }, {});
}

const flatAz = flatten(az as Tree);
const flatEn = flatten(en as Tree);
const placeholders = (s: string) => [...s.matchAll(/\{(\w+)/g)].map((m) => m[1]).sort();

describe("UI messages", () => {
  it("az.json and en.json have exactly the same keys", () => {
    expect(Object.keys(flatEn).sort()).toEqual(Object.keys(flatAz).sort());
  });

  it("no message is empty", () => {
    for (const [key, value] of Object.entries({ ...flatAz, ...flatEn })) expect(value.trim(), key).not.toBe("");
  });

  it("both languages use the same ICU placeholders", () => {
    for (const key of Object.keys(flatAz)) expect(placeholders(flatEn[key]!), key).toEqual(placeholders(flatAz[key]!));
  });

  it("every section has a navigation label, every header link a short label", () => {
    for (const { id } of SECTIONS) {
      expect(flatAz[`nav.${id}`], id).toBeDefined();
    }
    for (const { id } of HEADER_SECTIONS) {
      expect(flatAz[`navShort.${id}`], id).toBeDefined();
    }
  });

  it("enum labels cover every backend code (docs/API.md)", () => {
    expect(Object.keys(az.enums.level)).toEqual(["BEGINNER", "INTERMEDIATE", "ADVANCED"]);
    expect(Object.keys(az.enums.projectStatus)).toEqual(["IN_DEVELOPMENT", "ACTIVE", "COMPLETED"]);
    expect(Object.keys(az.enums.personCategory)).toEqual(["TEAM", "MENTOR", "SPEAKER"]);
    expect(Object.keys(az.enums.storyCategory)).toEqual(["ACTIVITY", "MEMBER_STORY"]);
    expect(Object.keys(az.enums.activityType)).toEqual(["WORKSHOP", "HACKATHON", "IDEATHON", "EVENT", "COLLABORATION"]);
    expect(Object.keys(az.enums.partnerTier)).toEqual(["STRATEGIC", "PARTNER", "SUPPORTER"]);
  });
});
