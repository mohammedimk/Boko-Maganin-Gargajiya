export type Lang = "ha" | "en";
export type Availability = "available" | "out-of-stock" | "enquire";

export const AVAILABILITY_VALUES: Availability[] = ["available", "out-of-stock", "enquire"];

export interface Product {
  id: string;
  slug: string;
  nameHa: string;
  nameEn: string | null;
  alternateNames: string[];
  category: string | null;
  descriptionHa: string | null;
  descriptionEn: string | null;
  /** Storage path ("products/x.webp"), local path ("/demo/x.svg") or null */
  image: string | null;
  priceNaira: number | null;
  availability: Availability;
  sellerName: string | null;
  sellerLocation: string | null;
  whatsappNumber: string | null;
  ingredients: string | null;
  regulatoryStatus: string | null;
  featured: boolean;
  published: boolean;
  isDemo: boolean;
  dateAdded: string;
}

/** Admin-only view: includes the private verification note. Never sent to public pages. */
export interface AdminProduct extends Product {
  internalNote: string | null;
  updatedAt: string;
}

export interface Category {
  slug: string;
  nameHa: string;
  nameEn: string;
  sortOrder: number;
}

export interface SiteSettings {
  siteName: string;
  whatsappNumber: string;
  defaultLanguage: Lang;
  contactEmail: string;
  contactPhoneDisplay: string;
  contactLocation: string;
  waTemplateHa: string;
  waTemplateEn: string;
}

export type SortKey = "featured" | "name" | "price-asc" | "price-desc" | "newest";
export const SORT_KEYS: SortKey[] = ["featured", "name", "price-asc", "price-desc", "newest"];
