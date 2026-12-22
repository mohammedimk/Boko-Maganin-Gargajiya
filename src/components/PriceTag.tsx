import type { Lang, Product } from "@/lib/types";
import { getDict } from "@/lib/i18n";
import { formatNaira } from "@/lib/text";

export default function PriceTag({ product, lang, showNote = false }: { product: Product; lang: Lang; showNote?: boolean }) {
  const t = getDict(lang);
  const price = formatNaira(product.priceNaira);
  if (!price) return <p className="text-sm font-medium text-earth-700">{t.product.priceNotProvided}</p>;
  return (
    <div>
      <p className="text-xl font-bold text-earth-900">{price}</p>
      <p className="text-xs font-medium text-earth-700">{product.isDemo ? t.product.samplePrice : t.product.listedPrice}</p>
      {showNote && <p className="mt-1 text-sm text-earth-700">{t.product.priceNote}</p>}
    </div>
  );
}
