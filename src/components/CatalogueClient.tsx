"use client";

import { useEffect, useMemo, useState } from "react";
import { Search, SlidersHorizontal, X } from "lucide-react";
import type { Category, Lang, Product, SortKey } from "@/lib/types";
import { SORT_KEYS } from "@/lib/types";
import { getDict } from "@/lib/i18n";
import { filterProducts } from "@/lib/search";
import type { WaConfig } from "@/lib/links";
import ProductCard from "./ProductCard";

const PAGE = 24;

function num(v: string): number | null {
  const n = Number(v.replace(/[,\s]/g, ""));
  return v.trim() !== "" && Number.isFinite(n) && n >= 0 ? n : null;
}

export default function CatalogueClient({ products, categories, lang, wa, initial }: {
  products: Product[]; categories: Category[]; lang: Lang; wa: WaConfig;
  initial: { q: string; category: string; sort: SortKey; min: string; max: string };
}) {
  const t = getDict(lang);
  const [q, setQ] = useState(initial.q);
  const [category, setCategory] = useState(initial.category);
  const [sort, setSort] = useState<SortKey>(initial.sort);
  const [min, setMin] = useState(initial.min);
  const [max, setMax] = useState(initial.max);
  const [visible, setVisible] = useState(PAGE);

  const results = useMemo(
    () => filterProducts(products, { q, category, sort, minPrice: num(min), maxPrice: num(max), categories }),
    [products, q, category, sort, min, max, categories],
  );

  // Keep the URL shareable without reloading the page.
  useEffect(() => {
    const p = new URLSearchParams();
    if (q.trim()) p.set("q", q.trim().replace(/\s+/g, " "));
    if (category) p.set("category", category);
    if (sort !== "featured") p.set("sort", sort);
    if (min) p.set("min", min);
    if (max) p.set("max", max);
    const s = p.toString();
    window.history.replaceState(null, "", s ? `?${s}` : window.location.pathname);
    setVisible(PAGE);
  }, [q, category, sort, min, max]);

  const hasFilters = q.trim() !== "" || category !== "" || sort !== "featured" || min !== "" || max !== "";
  const reset = () => { setQ(""); setCategory(""); setSort("featured"); setMin(""); setMax(""); };
  const sortLabels: Record<SortKey, string> = { featured: t.catalogue.sortFeatured, name: t.catalogue.sortName, "price-asc": t.catalogue.sortPriceAsc, "price-desc": t.catalogue.sortPriceDesc, newest: t.catalogue.sortNewest };

  return (
    <div>
      <form role="search" onSubmit={(e) => e.preventDefault()} className="card space-y-3 p-4">
        <div className="relative">
          <label htmlFor="cat-q" className="sr-only">{t.search.label}</label>
          <Search aria-hidden className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-earth-700" />
          <input id="cat-q" type="search" value={q} onChange={(e) => setQ(e.target.value)} autoComplete="off" enterKeyHint="search" placeholder={t.search.placeholder} className="input pl-11 pr-12 [&::-webkit-search-cancel-button]:hidden" />
          {q && (
            <button type="button" onClick={() => setQ("")} className="absolute right-1.5 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-lg hover:bg-herb-50">
              <X aria-hidden className="h-5 w-5" /><span className="sr-only">{t.search.clear}</span>
            </button>
          )}
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label htmlFor="cat-cat" className="label">{t.catalogue.category}</label>
            <select id="cat-cat" value={category} onChange={(e) => setCategory(e.target.value)} className="input">
              <option value="">{t.catalogue.allCategories}</option>
              {categories.map((c) => <option key={c.slug} value={c.slug}>{lang === "ha" ? c.nameHa : c.nameEn}</option>)}
            </select>
          </div>
          <div>
            <label htmlFor="cat-sort" className="label">{t.catalogue.sort}</label>
            <select id="cat-sort" value={sort} onChange={(e) => setSort(e.target.value as SortKey)} className="input">
              {SORT_KEYS.map((k) => <option key={k} value={k}>{sortLabels[k]}</option>)}
            </select>
          </div>
        </div>
        <details className="rounded-xl border border-earth-600/20 p-3" open={min !== "" || max !== ""}>
          <summary className="flex cursor-pointer items-center gap-2 font-semibold"><SlidersHorizontal aria-hidden className="h-4 w-4" />{t.catalogue.priceRange}</summary>
          <div className="mt-3 grid grid-cols-2 gap-3">
            <div><label htmlFor="cat-min" className="label">{t.catalogue.minPrice}</label><input id="cat-min" inputMode="numeric" value={min} onChange={(e) => setMin(e.target.value.replace(/[^\d.,]/g, ""))} className="input" /></div>
            <div><label htmlFor="cat-max" className="label">{t.catalogue.maxPrice}</label><input id="cat-max" inputMode="numeric" value={max} onChange={(e) => setMax(e.target.value.replace(/[^\d.,]/g, ""))} className="input" /></div>
          </div>
        </details>
        {hasFilters && <button type="button" onClick={reset} className="btn btn-secondary btn-sm">{t.catalogue.resetFilters}</button>}
      </form>

      <p aria-live="polite" className="mt-5 font-semibold">{t.catalogue.results(results.length)}</p>

      {results.length === 0 ? (
        <div className="mt-4 rounded-2xl border-2 border-dashed border-earth-600/40 p-8 text-center">
          <h2 className="text-xl font-bold">{t.catalogue.emptyTitle}</h2>
          <p className="mx-auto mt-2 max-w-md">{t.catalogue.emptyText}</p>
          {hasFilters && <button type="button" onClick={reset} className="btn btn-primary mt-4">{t.catalogue.resetFilters}</button>}
        </div>
      ) : (
        <>
          <div className="mt-4 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
            {results.slice(0, visible).map((p, i) => <ProductCard key={p.id} product={p} lang={lang} wa={wa} categories={categories} priority={i < 4} />)}
          </div>
          {visible < results.length && (
            <div className="mt-6 text-center"><button type="button" onClick={() => setVisible((v) => v + PAGE)} className="btn btn-secondary">+ {Math.min(PAGE, results.length - visible)}</button></div>
          )}
        </>
      )}
    </div>
  );
}
