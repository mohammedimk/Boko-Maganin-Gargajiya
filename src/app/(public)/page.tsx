import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import Disclaimer from "@/components/Disclaimer";
import ProductCard from "@/components/ProductCard";
import SearchForm from "@/components/SearchForm";
import { getCategories, getLang, getPublishedProducts, getSettings, siteUrl } from "@/lib/data";
import { getDict } from "@/lib/i18n";
import { waConfigFrom } from "@/lib/links";
import { sortProducts } from "@/lib/search";

export default async function HomePage() {
  const [lang, settings, categories, products] = await Promise.all([getLang(), getSettings(), getCategories(), getPublishedProducts()]);
  const t = getDict(lang);
  const wa = waConfigFrom(settings, siteUrl());
  const featured = sortProducts(products.filter((p) => p.featured), "featured").slice(0, 4);
  const recent = sortProducts(products, "newest").slice(0, 8);
  const counts = new Map<string, number>();
  products.forEach((p) => p.category && counts.set(p.category, (counts.get(p.category) ?? 0) + 1));

  return (
    <>
      <section className="bg-gradient-to-b from-herb-50 to-cream-50">
        <div className="container-page grid items-center gap-8 py-10 md:grid-cols-[1.2fr_1fr] md:py-14">
          <div>
            <h1 className="text-3xl font-bold text-herb-900 sm:text-4xl lg:text-5xl">{t.hero.title}</h1>
            <p className="mt-4 max-w-xl text-lg">{t.hero.text}</p>
            <div className="mt-6 max-w-xl"><SearchForm lang={lang} id="hero-search" large /></div>
            <p className="mt-2 text-sm font-medium text-earth-700">{t.hero.note}</p>
          </div>
          <div className="mx-auto w-full max-w-sm">
            <Image src="/brand/logo.webp" alt={settings.siteName} width={1200} height={800} priority sizes="(min-width:768px) 380px, 90vw" className="h-auto w-full rounded-3xl" />
          </div>
        </div>
      </section>

      <div className="container-page mt-8"><Disclaimer lang={lang} compact /></div>

      <section className="container-page mt-12" aria-labelledby="cats">
        <h2 id="cats" className="text-2xl font-bold">{t.home.categories}</h2>
        <ul className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {categories.map((c) => (
            <li key={c.slug}>
              <Link href={`/catalogue?category=${encodeURIComponent(c.slug)}`} className="card flex h-full flex-col justify-between gap-1 p-4 no-underline transition-colors hover:border-herb-700 hover:bg-herb-50">
                <span className="font-display text-lg font-bold text-herb-900">{lang === "ha" ? c.nameHa : c.nameEn}</span>
                <span className="text-sm text-earth-700">{counts.get(c.slug) ?? 0}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {products.length === 0 ? (
        <p className="container-page mt-12 rounded-2xl border-2 border-dashed border-earth-600/40 p-8 text-center">{t.home.noProducts}</p>
      ) : (
        <>
          {featured.length > 0 && (
            <section className="container-page mt-12" aria-labelledby="feat">
              <h2 id="feat" className="text-2xl font-bold">{t.home.featured}</h2>
              <div className="mt-4 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
                {featured.map((p, i) => <ProductCard key={p.id} product={p} lang={lang} wa={wa} categories={categories} priority={i < 2} />)}
              </div>
            </section>
          )}
          <section className="container-page mt-12" aria-labelledby="recent">
            <div className="flex items-end justify-between gap-4">
              <h2 id="recent" className="text-2xl font-bold">{t.home.recent}</h2>
              <Link href="/catalogue" className="inline-flex items-center gap-1 font-bold text-herb-800 underline">{t.home.viewAll}<ArrowRight aria-hidden className="h-4 w-4" /></Link>
            </div>
            <div className="mt-4 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
              {recent.map((p) => <ProductCard key={p.id} product={p} lang={lang} wa={wa} categories={categories} />)}
            </div>
          </section>
        </>
      )}
    </>
  );
}
