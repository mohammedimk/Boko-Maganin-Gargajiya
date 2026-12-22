import type { Metadata } from "next";
import CatalogueClient from "@/components/CatalogueClient";
import Disclaimer from "@/components/Disclaimer";
import { getCategories, getLang, getPublishedProducts, getSettings, siteUrl } from "@/lib/data";
import { getDict } from "@/lib/i18n";
import { waConfigFrom } from "@/lib/links";
import { SORT_KEYS, type SortKey } from "@/lib/types";

export const metadata: Metadata = { title: "Catalogue", description: "Search and browse the product catalogue by Hausa or English name." };

type Params = Promise<Record<string, string | string[] | undefined>>;
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";

export default async function CataloguePage({ searchParams }: { searchParams: Params }) {
  const sp = await searchParams;
  const [lang, settings, categories, products] = await Promise.all([getLang(), getSettings(), getCategories(), getPublishedProducts()]);
  const t = getDict(lang);
  const sortRaw = one(sp.sort) as SortKey;
  const cat = one(sp.category);
  const initial = {
    q: one(sp.q).slice(0, 100),
    category: categories.some((c) => c.slug === cat) ? cat : "",
    sort: SORT_KEYS.includes(sortRaw) ? sortRaw : ("featured" as SortKey),
    min: one(sp.min).replace(/[^\d.,]/g, "").slice(0, 12),
    max: one(sp.max).replace(/[^\d.,]/g, "").slice(0, 12),
  };
  return (
    <div className="container-page py-8">
      <h1 className="text-3xl font-bold text-herb-900">{t.catalogue.title}</h1>
      <p className="mt-1 mb-5 max-w-2xl text-earth-700">{t.catalogue.intro}</p>
      <CatalogueClient products={products} categories={categories} lang={lang} wa={waConfigFrom(settings, siteUrl())} initial={initial} />
      <div className="mt-10"><Disclaimer lang={lang} compact /></div>
    </div>
  );
}
