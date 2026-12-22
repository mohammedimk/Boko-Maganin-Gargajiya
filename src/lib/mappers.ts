import type { AdminProduct, Availability, Category, Lang, Product, SiteSettings } from "./types";
import { siteDefaults } from "@/config/site";

/* eslint-disable @typescript-eslint/no-explicit-any */
export function mapProduct(r: any): Product {
  return {
    id: String(r.id),
    slug: String(r.slug),
    nameHa: String(r.name_ha),
    nameEn: r.name_en ?? null,
    alternateNames: Array.isArray(r.alternate_names) ? r.alternate_names : [],
    category: r.category_slug ?? null,
    descriptionHa: r.description_ha ?? null,
    descriptionEn: r.description_en ?? null,
    image: r.image ?? null,
    priceNaira: r.price_naira === null || r.price_naira === undefined ? null : Number(r.price_naira),
    availability: (r.availability as Availability) ?? "enquire",
    sellerName: r.seller_name ?? null,
    sellerLocation: r.seller_location ?? null,
    whatsappNumber: r.whatsapp_number ?? null,
    ingredients: r.ingredients ?? null,
    regulatoryStatus: r.regulatory_status ?? null,
    featured: !!r.featured,
    published: !!r.published,
    isDemo: !!r.is_demo,
    dateAdded: String(r.date_added),
  };
}

export function mapAdminProduct(r: any, note: string | null): AdminProduct {
  return { ...mapProduct(r), internalNote: note, updatedAt: String(r.updated_at ?? r.date_added) };
}

export function mapCategory(r: any): Category {
  return { slug: r.slug, nameHa: r.name_ha, nameEn: r.name_en, sortOrder: r.sort_order ?? 0 };
}

export function mapSettings(r: any | null): SiteSettings {
  return {
    siteName: r?.site_name ?? siteDefaults.siteName,
    whatsappNumber: r?.whatsapp_number ?? siteDefaults.whatsappNumber,
    defaultLanguage: (r?.default_language as Lang) ?? siteDefaults.defaultLanguage,
    contactEmail: r?.contact_email ?? siteDefaults.contactEmail,
    contactPhoneDisplay: r?.contact_phone_display ?? siteDefaults.contactPhoneDisplay,
    contactLocation: r?.contact_location ?? siteDefaults.contactLocation,
    waTemplateHa: r?.wa_template_ha ?? "",
    waTemplateEn: r?.wa_template_en ?? "",
  };
}

/** Converts a product (camelCase) to DB column names. */
export function productToRow(p: {
  slug: string; nameHa: string; nameEn: string | null; alternateNames: string[]; category: string | null;
  descriptionHa: string | null; descriptionEn: string | null; image: string | null; priceNaira: number | null;
  availability: string; sellerName: string | null; sellerLocation: string | null; whatsappNumber: string | null;
  ingredients: string | null; regulatoryStatus: string | null; featured: boolean; published: boolean; isDemo: boolean;
}) {
  return {
    slug: p.slug,
    name_ha: p.nameHa,
    name_en: p.nameEn,
    alternate_names: p.alternateNames,
    category_slug: p.category,
    description_ha: p.descriptionHa,
    description_en: p.descriptionEn,
    image: p.image,
    price_naira: p.priceNaira,
    availability: p.availability,
    seller_name: p.sellerName,
    seller_location: p.sellerLocation,
    whatsapp_number: p.whatsappNumber,
    ingredients: p.ingredients,
    regulatory_status: p.regulatoryStatus,
    featured: p.featured,
    published: p.published,
    is_demo: p.isDemo,
  };
}
