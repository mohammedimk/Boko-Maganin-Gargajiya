import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dictionaries } from "@/lib/i18n";
import { about, privacy, safety } from "@/lib/content";

const flatKeys = (o: unknown, p = ""): string[] =>
  typeof o === "object" && o !== null ? Object.entries(o).flatMap(([k, v]) => flatKeys(v, `${p}${k}.`)) : [p];

describe("translations", () => {
  it("Hausa and English dictionaries have identical keys", () => expect(flatKeys(dictionaries.ha).sort()).toEqual(flatKeys(dictionaries.en).sort()));
  it("long-form pages exist in both languages with matching section counts", () => {
    for (const c of [about, safety, privacy]) expect(c.ha.sections.length).toBe(c.en.sections.length);
  });
  it("English disclaimer contains the required wording", () => {
    expect(dictionaries.en.disclaimer.text).toContain("is not medical advice");
    expect(dictionaries.en.disclaimer.text).toContain("Consult a qualified healthcare professional");
  });
});

describe("sample catalogue safety", () => {
  const items = JSON.parse(readFileSync("data/products.sample.json", "utf8")) as Array<Record<string, unknown>>;
  it("marks every sample record as demo and flags it in the text", () => {
    for (const p of items) {
      expect(p.isDemo).toBe(true);
      expect(String(p.descriptionEn)).toContain("DEMO");
      expect(String(p.descriptionHa)).toContain("DEMO");
    }
  });
  it("contains no medical claims, ingredients or regulatory claims", () => {
    const text = JSON.stringify(items).toLowerCase();
    for (const bad of ["cure", "treat", "heal", "diabetes", "hypertension", "fertility", "no side effect", "100% safe", "nafdac", "dosage"]) expect(text).not.toContain(bad);
    for (const p of items) { expect(p.ingredients).toBeNull(); expect(p.regulatoryStatus).toBeNull(); }
  });
  it("has unique, valid slugs", () => {
    const slugs = items.map((p) => String(p.slug));
    expect(new Set(slugs).size).toBe(slugs.length);
    for (const s of slugs) expect(s).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
  });
});
