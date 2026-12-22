import Image from "next/image";
import { PLACEHOLDER_IMAGE, resolveImage } from "@/lib/images";
import type { Lang, Product } from "@/lib/types";
import { getDict } from "@/lib/i18n";

export default function ProductImage({ product, lang, sizes, priority = false }: { product: Product; lang: Lang; sizes: string; priority?: boolean }) {
  const t = getDict(lang);
  const src = resolveImage(product.image);
  const isPlaceholder = !src;
  const finalSrc = src ?? PLACEHOLDER_IMAGE;
  return (
    <Image
      src={finalSrc}
      alt={isPlaceholder || finalSrc.startsWith("/demo/") ? t.product.placeholderAlt(product.nameHa) : t.product.imageAlt(product.nameHa)}
      fill
      sizes={sizes}
      priority={priority}
      unoptimized={finalSrc.endsWith(".svg")}
      className="object-cover"
    />
  );
}
