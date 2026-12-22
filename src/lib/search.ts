import type { Category, Lang, Product, SortKey } from "./types";

/**
 * Normalises text for matching:
 *  - case-insensitive, extra spaces collapsed
 *  - accents / tone marks removed
 *  - Hausa hooked letters folded to plain letters (ɓ→b, ɗ→d, ƙ→k, ƴ→y) so "ƙwaya" matches "kwaya"
 *  - apostrophes removed, other punctuation treated as spaces
 */
export function normalizeText(input: string): string {
  return input
    .toLowerCase()
    .replace(/ɓ/g, "b")
    .replace(/ɗ/g, "d")
    .replace(/ƙ/g, "k")
    .replace(/ƴ/g, "y")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/['’`´ʼ]/g, "")
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export interface FilterOptions {
  q?: string;
  category?: string;
  minPrice?: number | null;
  maxPrice?: number | null;
  sort?: SortKey;
  categories?: Category[];
  lang?: Lang;
}

function haystack(p: Product, categories: Category[]): string {
  const cat = categories.find((c) => c.slug === p.category);
  return normalizeText(
    [p.nameHa, p.nameEn ?? "", ...p.alternateNames, cat?.nameHa ?? "", cat?.nameEn ?? "", p.category ?? "", p.slug.replace(/-/g, " ")].join(" "),
  );
}

export function matchesQuery(p: Product, q: string, categories: Category[] = []): boolean {
  const tokens = normalizeText(q).split(" ").filter(Boolean);
  if (tokens.length === 0) return true;
  const h = haystack(p, categories);
  return tokens.every((t) => h.includes(t));
}

export function sortProducts(list: Product[], sort: SortKey): Product[] {
  const arr = [...list];
  const byNewest = (a: Product, b: Product) => Date.parse(b.dateAdded) - Date.parse(a.dateAdded);
  const nullLast = (a: number | null, b: number | null, dir: 1 | -1) => {
    if (a === null && b === null) return 0;
    if (a === null) return 1;
    if (b === null) return -1;
    return (a - b) * dir;
  };
  switch (sort) {
    case "name":
      return arr.sort((a, b) => a.nameHa.localeCompare(b.nameHa, "ha"));
    case "price-asc":
      return arr.sort((a, b) => nullLast(a.priceNaira, b.priceNaira, 1) || byNewest(a, b));
    case "price-desc":
      return arr.sort((a, b) => nullLast(a.priceNaira, b.priceNaira, -1) || byNewest(a, b));
    case "newest":
      return arr.sort(byNewest);
    case "featured":
    default:
      return arr.sort((a, b) => Number(b.featured) - Number(a.featured) || byNewest(a, b));
  }
}

export function filterProducts(products: Product[], opts: FilterOptions = {}): Product[] {
  const { q = "", category = "", minPrice = null, maxPrice = null, sort = "featured", categories = [] } = opts;
  const priceFilter = minPrice !== null || maxPrice !== null;
  const filtered = products.filter((p) => {
    if (category && p.category !== category) return false;
    if (priceFilter) {
      if (p.priceNaira === null) return false;
      if (minPrice !== null && p.priceNaira < minPrice) return false;
      if (maxPrice !== null && p.priceNaira > maxPrice) return false;
    }
    return matchesQuery(p, q, categories);
  });
  return sortProducts(filtered, sort);
}
