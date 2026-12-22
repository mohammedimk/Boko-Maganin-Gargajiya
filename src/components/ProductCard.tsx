import Link from "next/link";
import type { Category, Lang, Product } from "@/lib/types";
import { getDict } from "@/lib/i18n";
import { productWhatsAppUrl, isEnquiryOnly, type WaConfig } from "@/lib/links";
import ProductImage from "./ProductImage";
import AvailabilityBadge from "./AvailabilityBadge";
import PriceTag from "./PriceTag";
import WhatsAppButton from "./WhatsAppButton";

export default function ProductCard({ product, lang, wa, categories, priority = false }: { product: Product; lang: Lang; wa: WaConfig; categories: Category[]; priority?: boolean }) {
  const t = getDict(lang);
  const cat = categories.find((c) => c.slug === product.category);
  const catName = cat ? (lang === "ha" ? cat.nameHa : cat.nameEn) : null;
  const enquire = isEnquiryOnly(product);
  return (
    <article className="card group flex h-full flex-col overflow-hidden transition-shadow duration-200 hover:shadow-md">
      <Link href={`/products/${product.slug}`} className="relative block aspect-square overflow-hidden bg-cream-100" aria-label={`${t.product.viewDetails}: ${product.nameHa}`}>
        <ProductImage product={product} lang={lang} sizes="(min-width:1024px) 25vw, (min-width:640px) 33vw, 50vw" priority={priority} />
        {product.isDemo && <span className="badge absolute left-2 top-2 border-earth-700 bg-white text-earth-900">{t.product.sampleBadge}</span>}
      </Link>
      <div className="flex flex-1 flex-col gap-2 p-3 sm:p-4">
        <div className="flex flex-wrap items-center gap-2">
          <AvailabilityBadge availability={product.availability} lang={lang} />
          {catName && <span className="text-xs font-medium text-earth-700">{catName}</span>}
        </div>
        <h3 className="text-lg font-bold">
          <Link href={`/products/${product.slug}`} className="hover:underline">{product.nameHa}</Link>
        </h3>
        {product.nameEn && <p className="-mt-1 text-sm text-earth-700">{product.nameEn}</p>}
        <div className="mt-auto pt-1"><PriceTag product={product} lang={lang} /></div>
        <WhatsAppButton
          href={productWhatsAppUrl(product, lang, wa)}
          label={enquire ? t.wa.enquire : t.wa.book}
          lang={lang}
          size="sm"
        />
      </div>
    </article>
  );
}
