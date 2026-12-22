import type { MetadataRoute } from "next";
import { getPublishedProducts } from "@/lib/data";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/+$/, "");
  const pages = ["", "/catalogue", "/about", "/safety", "/contact", "/privacy"].map((p) => ({ url: `${base}${p}`, changeFrequency: "weekly" as const }));
  let products: MetadataRoute.Sitemap = [];
  try {
    products = (await getPublishedProducts()).map((p) => ({ url: `${base}/products/${p.slug}`, changeFrequency: "weekly" as const }));
  } catch {
    /* sitemap still lists static pages if the database is unreachable */
  }
  return [...pages, ...products];
}
