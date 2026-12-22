import type { Lang, Product, SiteSettings } from "./types";
import { buildMessage, buildWhatsAppUrl, normalizePhone, productUrl } from "./whatsapp";

export interface WaConfig {
  phone: string;
  templateHa: string;
  templateEn: string;
  siteUrl: string;
}

export function waConfigFrom(settings: SiteSettings, siteUrl: string): WaConfig {
  return { phone: settings.whatsappNumber, templateHa: settings.waTemplateHa, templateEn: settings.waTemplateEn, siteUrl };
}

/** WhatsApp enquiry link for one product. Per-product number overrides the global number. Null if no valid number. */
export function productWhatsAppUrl(product: Product, lang: Lang, cfg: WaConfig): string | null {
  const phone = normalizePhone(product.whatsappNumber) ?? normalizePhone(cfg.phone);
  if (!phone) return null;
  const message = buildMessage({
    lang,
    template: lang === "ha" ? cfg.templateHa : cfg.templateEn,
    vars: { product: product.nameHa, ref: product.slug, url: productUrl(cfg.siteUrl, product.slug) },
  });
  return buildWhatsAppUrl(phone, message);
}

export function reportWhatsAppUrl(product: Product | null, lang: Lang, cfg: WaConfig): string | null {
  const phone = normalizePhone(cfg.phone);
  if (!phone) return null;
  const message = buildMessage({
    lang,
    report: true,
    vars: { product: product?.nameHa ?? "-", ref: product?.slug ?? "-", url: product ? productUrl(cfg.siteUrl, product.slug) : "" },
  });
  return buildWhatsAppUrl(phone, message);
}

export function generalWhatsAppUrl(cfg: WaConfig, lang: Lang): string | null {
  const hello = lang === "ha" ? "Assalamu alaikum, ina da tambaya game da samfuran ku." : "Hello, I have a question about your products.";
  return buildWhatsAppUrl(cfg.phone, hello);
}

/** Button label: "Book" only when price and availability look confirmed; otherwise "Enquire". */
export function isEnquiryOnly(p: Product): boolean {
  return p.priceNaira === null || p.availability !== "available";
}
