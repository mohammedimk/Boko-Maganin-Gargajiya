import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Flag } from "lucide-react";
import AvailabilityBadge from "@/components/AvailabilityBadge";
import Disclaimer from "@/components/Disclaimer";
import PriceTag from "@/components/PriceTag";
import ProductCard from "@/components/ProductCard";
import ProductImage from "@/components/ProductImage";
import WhatsAppButton from "@/components/WhatsAppButton";
import { getCategories, getLang, getProductBySlug, getPublishedProducts, getSettings, siteUrl } from "@/lib/data";
import { getDict } from "@/lib/i18n";
import { isEnquiryOnly, productWhatsAppUrl, reportWhatsAppUrl, waConfigFrom } from "@/lib/links";
import { resolveImage } from "@/lib/images";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const p = await getProductBySlug(slug);
  if (!p) return { title: "Not found" };
  const img = resolveImage(p.image);
  const title = p.nameEn ? `${p.nameHa} (${p.nameEn})` : p.nameHa;
  return {
    title,
    description: `${p.nameHa}: product listing and WhatsApp enquiry. Seller-provided information, not medical advice.`,
    openGraph: { title, images: img && !img.endsWith(".svg") ? [{ url: img }] : undefined },
    alternates: { canonical: `/products/${p.slug}` },
  };
}

export default async function ProductPage({ params }: Props) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) notFound();
  const [lang, settings, categories, all] = await Promise.all([getLang(), getSettings(), getCategories(), getPublishedProducts()]);
  const t = getDict(lang);
  const wa = waConfigFrom(settings, siteUrl());
  const cat = categories.find((c) => c.slug === product.category);
  const desc = (lang === "ha" ? product.descriptionHa ?? product.descriptionEn : product.descriptionEn ?? product.descriptionHa) ?? null;
  const related = all.filter((p) => p.category === product.category && p.id !== product.id).slice(0, 4);
  const report = reportWhatsAppUrl(product, lang, wa);
  const np = t.product.notProvided;

  const rows: [string, React.ReactNode][] = [
    [t.product.hausaName, product.nameHa],
    [t.product.englishName, product.nameEn ?? np],
    [t.product.category, cat ? (lang === "ha" ? cat.nameHa : cat.nameEn) : np],
    [t.product.seller, product.sellerName ?? np],
    [t.product.location, product.sellerLocation ?? np],
    [t.product.ingredients, product.ingredients ?? np],
    [t.product.regulatory, product.regulatoryStatus ?? np],
    [t.product.reference, <code key="r" className="rounded bg-cream-100 px-1.5 py-0.5 text-sm">{product.slug}</code>],
  ];

  return (
    <div className="container-page py-6 sm:py-8">
      <Link href="/catalogue" className="inline-flex items-center gap-1 font-semibold text-herb-800 underline"><ArrowLeft aria-hidden className="h-4 w-4" />{t.product.back}</Link>

      <div className="mt-4 grid gap-8 md:grid-cols-2">
        <div className="relative aspect-square overflow-hidden rounded-3xl border border-earth-600/15 bg-cream-100">
          <ProductImage product={product} lang={lang} sizes="(min-width:768px) 50vw, 100vw" priority />
          {product.isDemo && <span className="badge absolute left-3 top-3 border-earth-700 bg-white text-earth-900">{t.product.sampleBadge}</span>}
        </div>

        <div>
          <h1 className="text-3xl font-bold text-herb-900">{product.nameHa}</h1>
          {product.nameEn && <p className="mt-1 text-lg text-earth-700">{product.nameEn}</p>}
          <div className="mt-3 flex flex-wrap items-center gap-3"><AvailabilityBadge availability={product.availability} lang={lang} /></div>
          {product.isDemo && <p role="note" className="mt-3 rounded-xl border-2 border-earth-600 bg-gold-300/30 p-3 text-sm font-semibold">{t.product.sampleNote}</p>}
          <div className="mt-4"><PriceTag product={product} lang={lang} showNote /></div>

          <div className="mt-5 space-y-2">
            <WhatsAppButton href={productWhatsAppUrl(product, lang, wa)} label={isEnquiryOnly(product) ? t.wa.enquire : t.wa.book} lang={lang} />
            <p className="text-sm text-earth-700">{t.wa.explain}</p>
            <p className="text-sm font-medium">{t.wa.noHealthInfo}</p>
          </div>

          <section className="mt-6" aria-labelledby="desc">
            <h2 id="desc" className="text-xl font-bold">{t.product.description}</h2>
            <p className="mt-1 whitespace-pre-line">{desc ?? np}</p>
          </section>
        </div>
      </div>

      <section className="mt-8" aria-labelledby="details">
        <h2 id="details" className="sr-only">Details</h2>
        <dl className="card divide-y divide-earth-600/10">
          {rows.map(([k, v]) => (
            <div key={k} className="grid gap-1 p-3 sm:grid-cols-[16rem_1fr] sm:p-4">
              <dt className="font-semibold">{k}</dt>
              <dd className="break-words">{v}</dd>
            </div>
          ))}
          {product.alternateNames.length > 0 && (
            <div className="grid gap-1 p-3 sm:grid-cols-[16rem_1fr] sm:p-4"><dt className="font-semibold">{t.product.alsoKnownAs}</dt><dd>{product.alternateNames.join(", ")}</dd></div>
          )}
        </dl>
      </section>

      <div className="mt-8"><Disclaimer lang={lang} /></div>

      <section className="mt-6 rounded-2xl border border-earth-600/20 bg-white p-4" aria-labelledby="rep">
        <h2 id="rep" className="flex items-center gap-2 text-lg font-bold"><Flag aria-hidden className="h-5 w-5" />{t.product.report}</h2>
        <p className="mt-1 text-sm">{t.product.reportHelp}</p>
        <div className="mt-3 flex flex-wrap gap-3">
          {report ? <WhatsAppButton href={report} label={t.contact.reportButton} lang={lang} variant="secondary" size="sm" fullWidth={false} /> : null}
          <Link href="/contact" className="btn btn-secondary btn-sm no-underline">{t.nav.contact}</Link>
        </div>
      </section>

      {related.length > 0 && (
        <section className="mt-10" aria-labelledby="rel">
          <h2 id="rel" className="text-2xl font-bold">{t.product.related}</h2>
          <div className="mt-4 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
            {related.map((p) => <ProductCard key={p.id} product={p} lang={lang} wa={wa} categories={categories} />)}
          </div>
        </section>
      )}
    </div>
  );
}
