import { PRODUCT_IMAGE_BUCKET } from "@/config/site";

export const PLACEHOLDER_IMAGE = "/demo/placeholder-product.svg";

/** Resolves a stored image reference (storage path or local /demo path) to a URL. Safe in server and client code. */
export function resolveImage(image: string | null | undefined): string | null {
  if (!image) return null;
  if (image.startsWith("/")) return image;
  const base = process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (!base) return null;
  return `${base.replace(/\/+$/, "")}/storage/v1/object/public/${PRODUCT_IMAGE_BUCKET}/${image}`;
}
