"use server";

import { revalidatePath } from "next/cache";
import { PRODUCT_IMAGE_BUCKET } from "@/config/site";
import { assertAdmin } from "@/lib/admin";
import { productToRow } from "@/lib/mappers";
import { slugify } from "@/lib/text";
import { categorySchema, checkImageBytes, rawFromFormData, settingsSchema, validateProduct, type FieldErrors } from "@/lib/validation";
import { AVAILABILITY_VALUES } from "@/lib/types";

export interface ActionState { ok?: boolean; message?: string; errors?: FieldErrors; id?: string; slug?: string }

const MIME: Record<string, string> = { jpg: "image/jpeg", png: "image/png", webp: "image/webp" };

function refresh() {
  revalidatePath("/", "layout");
}

/* ------------------------------------------------------------------ images */

export async function uploadImageAction(formData: FormData): Promise<{ ok: true; path: string } | { ok: false; error: string }> {
  const { supabase } = await assertAdmin();
  const file = formData.get("file");
  if (!(file instanceof File)) return { ok: false, error: "No file received." };
  const bytes = new Uint8Array(await file.arrayBuffer());
  const check = checkImageBytes(bytes, file.type, file.size);
  if (!check.ok || !check.ext) return { ok: false, error: check.error ?? "Invalid image." };
  const path = `products/${crypto.randomUUID()}.${check.ext}`;
  const { error } = await supabase.storage.from(PRODUCT_IMAGE_BUCKET).upload(path, bytes, { contentType: MIME[check.ext], upsert: false, cacheControl: "31536000" });
  if (error) return { ok: false, error: `Upload failed: ${error.message}` };
  return { ok: true, path };
}

/** Removes an uploaded-but-never-saved image (when the admin replaces or removes it before saving). */
export async function discardUploadedImageAction(path: string): Promise<void> {
  const { supabase } = await assertAdmin();
  if (!/^products\/[A-Za-z0-9._-]+$/.test(path)) return;
  // Never delete an image that a product still uses.
  const { count } = await supabase.from("products").select("id", { count: "exact", head: true }).eq("image", path);
  if ((count ?? 0) === 0) await supabase.storage.from(PRODUCT_IMAGE_BUCKET).remove([path]);
}

async function removeImageIfUnused(supabase: Awaited<ReturnType<typeof assertAdmin>>["supabase"], path: string | null | undefined) {
  if (!path || !/^products\/[A-Za-z0-9._-]+$/.test(path)) return;
  const { count } = await supabase.from("products").select("id", { count: "exact", head: true }).eq("image", path);
  if ((count ?? 0) === 0) await supabase.storage.from(PRODUCT_IMAGE_BUCKET).remove([path]);
}

/* ---------------------------------------------------------------- products */

export async function saveProductAction(formData: FormData): Promise<ActionState> {
  const { supabase } = await assertAdmin();
  const id = String(formData.get("id") ?? "").trim() || null;
  if (id && !/^[0-9a-f-]{36}$/i.test(id)) return { ok: false, message: "Invalid product id." };

  const parsed = validateProduct(rawFromFormData(formData));
  if (!parsed.ok) return { ok: false, message: "Please fix the highlighted fields.", errors: parsed.errors };
  const d = parsed.data;

  // ---- slug handling ----
  const explicitSlug = d.slug && d.slug.length > 0 ? d.slug : null;
  let slug = explicitSlug ?? (slugify(d.nameEn || d.nameHa) || "product");
  const taken = async (s: string) => {
    let q = supabase.from("products").select("id", { count: "exact", head: true }).eq("slug", s);
    if (id) q = q.neq("id", id);
    const { count } = await q;
    return (count ?? 0) > 0;
  };
  if (await taken(slug)) {
    if (explicitSlug) return { ok: false, message: "That slug is already used by another product.", errors: { slug: "This slug is already in use. Choose a different one." } };
    let n = 2;
    while (n < 50 && (await taken(`${slug}-${n}`))) n++;
    slug = `${slug}-${n}`;
  }

  const row = productToRow({ ...d, slug });
  let productId = id;
  let oldImage: string | null = null;

  if (id) {
    const { data: prev } = await supabase.from("products").select("image").eq("id", id).maybeSingle();
    oldImage = prev?.image ?? null;
    const { error } = await supabase.from("products").update(row).eq("id", id);
    if (error) return dbError(error);
  } else {
    const { data, error } = await supabase.from("products").insert(row).select("id").single();
    if (error) return dbError(error);
    productId = data.id;
  }

  // ---- internal (private) note ----
  if (productId) {
    if (d.internalNote) await supabase.from("product_internal_notes").upsert({ product_id: productId, note: d.internalNote, updated_at: new Date().toISOString() });
    else await supabase.from("product_internal_notes").delete().eq("product_id", productId);
  }
  if (oldImage && oldImage !== d.image) await removeImageIfUnused(supabase, oldImage);

  refresh();
  return { ok: true, message: id ? "Product saved." : "Product created.", id: productId ?? undefined, slug };
}

function dbError(error: { code?: string; message: string }): ActionState {
  if (error.code === "23505") return { ok: false, message: "That slug is already in use.", errors: { slug: "This slug is already in use." } };
  if (error.code === "23503") return { ok: false, message: "The selected category does not exist.", errors: { category: "Choose an existing category." } };
  if (error.code === "42501") return { ok: false, message: "Permission denied by database policy." };
  return { ok: false, message: `Could not save: ${error.message}` };
}

export async function setPublishedAction(id: string, published: boolean): Promise<ActionState> {
  const { supabase } = await assertAdmin();
  const { error } = await supabase.from("products").update({ published }).eq("id", id);
  if (error) return dbError(error);
  refresh();
  return { ok: true, message: published ? "Published." : "Unpublished." };
}

export async function setAvailabilityAction(id: string, availability: string): Promise<ActionState> {
  const { supabase } = await assertAdmin();
  if (!(AVAILABILITY_VALUES as string[]).includes(availability)) return { ok: false, message: "Invalid availability." };
  const { error } = await supabase.from("products").update({ availability }).eq("id", id);
  if (error) return dbError(error);
  refresh();
  return { ok: true, message: "Availability updated." };
}

export async function deleteProductAction(id: string): Promise<ActionState> {
  const { supabase } = await assertAdmin();
  if (!/^[0-9a-f-]{36}$/i.test(id)) return { ok: false, message: "Invalid product id." };
  const { data: prev } = await supabase.from("products").select("image").eq("id", id).maybeSingle();
  const { error } = await supabase.from("products").delete().eq("id", id);
  if (error) return dbError(error);
  await removeImageIfUnused(supabase, prev?.image);
  refresh();
  return { ok: true, message: "Product deleted." };
}

/* -------------------------------------------------------------- categories */

export async function saveCategoryAction(formData: FormData): Promise<ActionState> {
  const { supabase } = await assertAdmin();
  const originalSlug = String(formData.get("originalSlug") ?? "").trim();
  const r = categorySchema.safeParse({ slug: formData.get("slug") || formData.get("nameEn"), nameHa: formData.get("nameHa"), nameEn: formData.get("nameEn"), sortOrder: formData.get("sortOrder") });
  if (!r.success) return { ok: false, message: r.error.issues[0]?.message ?? "Invalid category." };
  const row = { slug: r.data.slug, name_ha: r.data.nameHa, name_en: r.data.nameEn, sort_order: r.data.sortOrder };
  const { error } = originalSlug ? await supabase.from("categories").update(row).eq("slug", originalSlug) : await supabase.from("categories").insert(row);
  if (error) return { ok: false, message: error.code === "23505" ? "A category with that slug already exists." : `Could not save: ${error.message}` };
  refresh();
  return { ok: true, message: "Category saved." };
}

export async function deleteCategoryAction(slug: string): Promise<ActionState> {
  const { supabase } = await assertAdmin();
  const { error } = await supabase.from("categories").delete().eq("slug", slug);
  if (error) return { ok: false, message: `Could not delete: ${error.message}` };
  refresh();
  return { ok: true, message: "Category deleted. Its products are now uncategorised." };
}

/* ---------------------------------------------------------------- settings */

export async function saveSettingsAction(formData: FormData): Promise<ActionState> {
  const { supabase } = await assertAdmin();
  const r = settingsSchema.safeParse(Object.fromEntries([...formData.entries()].filter(([, v]) => typeof v === "string")));
  if (!r.success) {
    const errors: FieldErrors = {};
    for (const i of r.error.issues) errors[String(i.path[0])] ??= i.message;
    return { ok: false, message: "Please fix the highlighted fields.", errors };
  }
  const d = r.data;
  const { error } = await supabase.from("settings").upsert({
    id: 1,
    site_name: d.siteName,
    whatsapp_number: d.whatsappNumber,
    default_language: d.defaultLanguage,
    contact_email: d.contactEmail,
    contact_phone_display: d.contactPhoneDisplay,
    contact_location: d.contactLocation,
    wa_template_ha: d.waTemplateHa,
    wa_template_en: d.waTemplateEn,
  });
  if (error) return { ok: false, message: `Could not save: ${error.message}` };
  refresh();
  return { ok: true, message: "Settings saved." };
}
