import "server-only";
import { cookies } from "next/headers";
import { cache } from "react";
import sample from "../../data/products.sample.json";
import { LANG_COOKIE, PRODUCT_IMAGE_BUCKET, siteDefaults } from "@/config/site";
import { createPublicClient } from "./supabase/public";
import { isSupabaseConfigured, getSupabaseEnv } from "./supabase/env";
import { mapCategory, mapProduct, mapSettings } from "./mappers";
import { isLang } from "./i18n";
import type { Category, Lang, Product, SiteSettings } from "./types";

/* ---------- demo-mode fallback (only when Supabase env vars are missing) ---------- */
const DEMO_CATEGORIES: Category[] = [
  { slug: "oils", nameHa: "Mai", nameEn: "Oils", sortOrder: 1 },
  { slug: "leaves", nameHa: "Ganye", nameEn: "Leaves", sortOrder: 2 },
  { slug: "roots", nameHa: "Saiwoyi", nameEn: "Roots", sortOrder: 3 },
  { slug: "seeds", nameHa: "Iri", nameEn: "Seeds", sortOrder: 4 },
  { slug: "powders", nameHa: "Gari", nameEn: "Powders", sortOrder: 5 },
  { slug: "other", nameHa: "Sauran samfura", nameEn: "Other products", sortOrder: 6 },
];

function demoProducts(): Product[] {
  return (sample as Array<Record<string, unknown>>).map((s) => ({
    id: String(s.slug),
    slug: String(s.slug),
    nameHa: String(s.nameHa),
    nameEn: (s.nameEn as string) ?? null,
    alternateNames: (s.alternateNames as string[]) ?? [],
    category: (s.category as string) ?? null,
    descriptionHa: (s.descriptionHa as string) ?? null,
    descriptionEn: (s.descriptionEn as string) ?? null,
    image: (s.image as string) ?? null,
    priceNaira: (s.priceNaira as number) ?? null,
    availability: s.availability as Product["availability"],
    sellerName: (s.sellerName as string) ?? null,
    sellerLocation: (s.sellerLocation as string) ?? null,
    whatsappNumber: (s.whatsappNumber as string) ?? null,
    ingredients: (s.ingredients as string) ?? null,
    regulatoryStatus: (s.regulatoryStatus as string) ?? null,
    featured: !!s.featured,
    published: !!s.published,
    isDemo: !!s.isDemo,
    dateAdded: String(s.dateAdded),
  }));
}

export const isDemoMode = () => !isSupabaseConfigured();

/* ---------- settings ---------- */
export const getSettings = cache(async (): Promise<SiteSettings> => {
  const db = createPublicClient();
  if (!db) return mapSettings(null);
  const { data, error } = await db.from("settings").select("*").eq("id", 1).maybeSingle();
  if (error) {
    console.error("settings read failed", error.message);
    return mapSettings(null);
  }
  return mapSettings(data);
});

export async function getLang(): Promise<Lang> {
  const c = (await cookies()).get(LANG_COOKIE)?.value;
  if (isLang(c)) return c;
  try {
    return (await getSettings()).defaultLanguage;
  } catch {
    return siteDefaults.defaultLanguage;
  }
}

/* ---------- categories & products ---------- */
export const getCategories = cache(async (): Promise<Category[]> => {
  const db = createPublicClient();
  if (!db) return DEMO_CATEGORIES;
  const { data, error } = await db.from("categories").select("*").order("sort_order").order("name_en");
  if (error) throw new Error(`Could not load categories: ${error.message}`);
  return (data ?? []).map(mapCategory);
});

/** All published products (RLS guarantees only published rows are returned). */
export const getPublishedProducts = cache(async (): Promise<Product[]> => {
  const db = createPublicClient();
  if (!db) return demoProducts().filter((p) => p.published);
  const { data, error } = await db
    .from("products")
    .select("*")
    .eq("published", true)
    .order("date_added", { ascending: false })
    .limit(2000);
  if (error) throw new Error(`Could not load products: ${error.message}`);
  return (data ?? []).map(mapProduct);
});

export async function getProductBySlug(slug: string): Promise<Product | null> {
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)) return null;
  const db = createPublicClient();
  if (!db) return demoProducts().find((p) => p.slug === slug && p.published) ?? null;
  const { data, error } = await db.from("products").select("*").eq("slug", slug).eq("published", true).maybeSingle();
  if (error) throw new Error(`Could not load product: ${error.message}`);
  return data ? mapProduct(data) : null;
}

/** Resolves a stored image reference to a URL usable by next/image. */
export function imageUrl(image: string | null): string | null {
  if (!image) return null;
  if (image.startsWith("/")) return image;
  const env = getSupabaseEnv();
  if (!env) return null;
  return `${env.url.replace(/\/+$/, "")}/storage/v1/object/public/${PRODUCT_IMAGE_BUCKET}/${image}`;
}

export function siteUrl(): string {
  return (process.env.NEXT_PUBLIC_SITE_URL || "").replace(/\/+$/, "");
}
