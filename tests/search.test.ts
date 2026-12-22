import { describe, expect, it } from "vitest";
import { filterProducts, matchesQuery, normalizeText, sortProducts } from "@/lib/search";
import { categories, products } from "./fixtures";

describe("normalizeText", () => {
  it("lowercases, trims and collapses spaces", () => expect(normalizeText("  SaMfuRin   KWAYA ")).toBe("samfurin kwaya"));
  it("folds Hausa hooked letters", () => expect(normalizeText("Ƙwaya Ɗanye Ɓaure Ƴaƴa")).toBe("kwaya danye baure yaya"));
  it("removes apostrophes and accents", () => expect(normalizeText("Ta'ba Café")).toBe("taba cafe"));
});

describe("search", () => {
  it("finds by Hausa name with or without hooked letters", () => {
    expect(filterProducts(products, { q: "ƙwaya" }).map((p) => p.slug)).toEqual(["demo-one"]);
    expect(filterProducts(products, { q: "kwaya" }).map((p) => p.slug)).toEqual(["demo-one"]);
  });
  it("finds by English name, case-insensitively", () => expect(filterProducts(products, { q: "ALPHA OIL" }).map((p) => p.slug)).toEqual(["demo-four"]));
  it("finds by alternate spelling", () => expect(filterProducts(products, { q: "danyen ganye" }).map((p) => p.slug)).toEqual(["demo-two"]));
  it("finds by category name in either language", () => {
    expect(filterProducts(products, { q: "ganye", categories }).length).toBe(2);
    expect(filterProducts(products, { q: "leaves", categories }).length).toBe(2);
  });
  it("handles extra whitespace and empty query", () => {
    expect(matchesQuery(products[0], "   demo    ")).toBe(true);
    expect(filterProducts(products, { q: "   " }).length).toBe(4);
  });
  it("requires every word to match", () => expect(filterProducts(products, { q: "demo zzz" })).toEqual([]));
  it("returns nothing for unknown terms", () => expect(filterProducts(products, { q: "nothing-here" })).toEqual([]));
});

describe("filters and sorting", () => {
  it("filters by category", () => expect(filterProducts(products, { category: "oils" }).length).toBe(2));
  it("filters by price range and excludes products with no price", () => {
    const r = filterProducts(products, { minPrice: 600, maxPrice: 2000 });
    expect(r.map((p) => p.slug)).toEqual(["demo-one"]);
  });
  it("sorts by name A–Z", () => expect(sortProducts(products, "name")[0].slug).toBe("demo-four"));
  it("sorts price low to high with unpriced last", () => {
    const s = sortProducts(products, "price-asc").map((p) => p.priceNaira);
    expect(s).toEqual([500, 1000, 3000, null]);
  });
  it("sorts price high to low with unpriced last", () => expect(sortProducts(products, "price-desc").map((p) => p.priceNaira)).toEqual([3000, 1000, 500, null]));
  it("sorts newest first", () => expect(sortProducts(products, "newest")[0].slug).toBe("demo-three"));
  it("sorts featured first", () => expect(sortProducts(products, "featured")[0].slug).toBe("demo-two"));
  it("does not mutate the input", () => {
    const copy = [...products];
    sortProducts(products, "name");
    expect(products).toEqual(copy);
  });
});
