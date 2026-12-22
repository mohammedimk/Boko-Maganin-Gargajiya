"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState, useTransition } from "react";
import { discardUploadedImageAction, saveProductAction, uploadImageAction, type ActionState } from "@/app/admin/actions";
import { ALLOWED_IMAGE_TYPES, MAX_SOURCE_BYTES, MAX_UPLOAD_BYTES } from "@/config/site";
import { resolveImage } from "@/lib/images";
import type { Category } from "@/lib/types";

export interface ProductFormValues {
  id: string; slug: string; nameHa: string; nameEn: string; alternateNames: string; category: string;
  descriptionHa: string; descriptionEn: string; image: string; priceNaira: string; availability: string;
  sellerName: string; sellerLocation: string; whatsappNumber: string; ingredients: string; regulatoryStatus: string;
  internalNote: string; featured: boolean; published: boolean; isDemo: boolean;
}

export const EMPTY_PRODUCT: ProductFormValues = {
  id: "", slug: "", nameHa: "", nameEn: "", alternateNames: "", category: "", descriptionHa: "", descriptionEn: "", image: "",
  priceNaira: "", availability: "enquire", sellerName: "", sellerLocation: "", whatsappNumber: "", ingredients: "",
  regulatoryStatus: "", internalNote: "", featured: false, published: false, isDemo: false,
};

/** Shrinks a photo in the browser (max 1200px, WebP) so uploads stay small and fast on mobile data. */
async function compress(file: File): Promise<File> {
  if (typeof createImageBitmap !== "function") return file;
  try {
    const bmp = await createImageBitmap(file);
    const scale = Math.min(1, 1200 / Math.max(bmp.width, bmp.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bmp.width * scale);
    canvas.height = Math.round(bmp.height * scale);
    canvas.getContext("2d")?.drawImage(bmp, 0, 0, canvas.width, canvas.height);
    const blob: Blob | null = await new Promise((res) => canvas.toBlob(res, "image/webp", 0.82));
    if (!blob || blob.type !== "image/webp") return file;
    return new File([blob], "photo.webp", { type: "image/webp" });
  } catch {
    return file;
  }
}

export default function ProductForm({ initial, categories }: { initial: ProductFormValues; categories: Category[] }) {
  const [v, setV] = useState<ProductFormValues>(initial);
  const [saved, setSaved] = useState<ProductFormValues>(initial);
  const [state, setState] = useState<ActionState | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [pending, start] = useTransition();
  const fileRef = useRef<HTMLInputElement>(null);
  const dirty = useMemo(() => JSON.stringify(v) !== JSON.stringify(saved), [v, saved]);
  const errors = state?.errors ?? {};

  useEffect(() => {
    if (!dirty) return;
    const h = (e: BeforeUnloadEvent) => { e.preventDefault(); e.returnValue = ""; };
    window.addEventListener("beforeunload", h);
    return () => window.removeEventListener("beforeunload", h);
  }, [dirty]);

  const set = <K extends keyof ProductFormValues>(k: K, val: ProductFormValues[K]) => setV((p) => ({ ...p, [k]: val }));

  async function onFile(file: File | undefined) {
    if (!file) return;
    setUploadError(null);
    if (!(ALLOWED_IMAGE_TYPES as readonly string[]).includes(file.type)) return setUploadError("Only JPEG, PNG or WebP photographs are allowed.");
    if (file.size > MAX_SOURCE_BYTES) return setUploadError(`That photo is too large (${(file.size / 1048576).toFixed(1)} MB). Maximum is ${MAX_SOURCE_BYTES / 1048576} MB.`);
    setUploading(true);
    try {
      const small = await compress(file);
      if (small.size > MAX_UPLOAD_BYTES) return setUploadError(`The photo is still ${(small.size / 1048576).toFixed(1)} MB after compression. Use a smaller photo (max ${MAX_UPLOAD_BYTES / 1048576} MB).`);
      const fd = new FormData();
      fd.set("file", small);
      const r = await uploadImageAction(fd);
      if (!r.ok) return setUploadError(r.error);
      // Throw away a previous unsaved upload that is being replaced.
      if (v.image && v.image !== saved.image && v.image.startsWith("products/")) void discardUploadedImageAction(v.image);
      set("image", r.path);
    } catch (e) {
      setUploadError(e instanceof Error ? e.message : "Upload failed. Check your connection and try again.");
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  }

  function removeImage() {
    if (v.image && v.image !== saved.image && v.image.startsWith("products/")) void discardUploadedImageAction(v.image);
    set("image", "");
  }

  function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData();
    (Object.keys(v) as (keyof ProductFormValues)[]).forEach((k) => {
      const val = v[k];
      fd.set(k, typeof val === "boolean" ? (val ? "on" : "") : val);
    });
    setState(null);
    start(async () => {
      const r = await saveProductAction(fd);
      setState(r);
      if (r.ok) {
        const next = { ...v, id: r.id ?? v.id, slug: r.slug ?? v.slug };
        setV(next);
        setSaved(next);
      }
    });
  }

  const preview = resolveImage(v.image);
  const err = (k: string) => (errors[k] ? <p id={`e-${k}`} className="mt-1 text-sm font-semibold text-red-800">{errors[k]}</p> : null);
  const inv = (k: string) => ({ "aria-invalid": errors[k] ? true : undefined, "aria-describedby": errors[k] ? `e-${k}` : undefined });

  return (
    <form onSubmit={submit} className="space-y-6" noValidate>
      <div aria-live="polite">
        {state?.message && (
          <p role={state.ok ? "status" : "alert"} className={`rounded-xl border-2 p-3 font-semibold ${state.ok ? "border-herb-700 bg-herb-50" : "border-red-700 bg-red-50"}`}>
            {state.ok ? "Saved: " : "Error: "}{state.message}
            {state.ok && state.slug && v.published && <> <Link className="underline" href={`/products/${state.slug}`} target="_blank">View on site</Link></>}
          </p>
        )}
      </div>

      <fieldset className="card space-y-4 p-4"><legend className="px-1 text-lg font-bold">Names</legend>
        <div>
          <label className="label" htmlFor="nameHa">Hausa name *</label>
          <input id="nameHa" className="input" value={v.nameHa} onChange={(e) => set("nameHa", e.target.value)} maxLength={120} required {...inv("nameHa")} />
          {err("nameHa")}
        </div>
        <div>
          <label className="label" htmlFor="nameEn">English / common name (only if verified)</label>
          <input id="nameEn" className="input" value={v.nameEn} onChange={(e) => set("nameEn", e.target.value)} maxLength={120} {...inv("nameEn")} />
          {err("nameEn")}
        </div>
        <div>
          <label className="label" htmlFor="alternateNames">Alternate spellings / search keywords</label>
          <textarea id="alternateNames" className="input min-h-[80px]" value={v.alternateNames} onChange={(e) => set("alternateNames", e.target.value)} {...inv("alternateNames")} />
          <p className="mt-1 text-xs text-earth-700">Separate with commas or new lines. Helps visitors find the product. Do not add disease or treatment claims.</p>
          {err("alternateNames")}
        </div>
        <div>
          <label className="label" htmlFor="slug">URL slug (reference)</label>
          <input id="slug" className="input" value={v.slug} onChange={(e) => set("slug", e.target.value)} maxLength={80} placeholder="auto-generated if left empty" {...inv("slug")} />
          <p className="mt-1 text-xs text-earth-700">Lowercase letters, numbers and hyphens. Appears in the product link and WhatsApp message. Changing it breaks old links.</p>
          {err("slug")}
        </div>
      </fieldset>

      <fieldset className="card space-y-4 p-4"><legend className="px-1 text-lg font-bold">Catalogue details</legend>
        <div>
          <label className="label" htmlFor="category">Category</label>
          <select id="category" className="input" value={v.category} onChange={(e) => set("category", e.target.value)} {...inv("category")}>
            <option value="">— none —</option>
            {categories.map((c) => <option key={c.slug} value={c.slug}>{c.nameEn} / {c.nameHa}</option>)}
          </select>
          {err("category")}
        </div>
        <div>
          <label className="label" htmlFor="descriptionHa">Description (Hausa)</label>
          <textarea id="descriptionHa" className="input min-h-[110px]" value={v.descriptionHa} onChange={(e) => set("descriptionHa", e.target.value)} maxLength={2000} />
          {err("descriptionHa")}
        </div>
        <div>
          <label className="label" htmlFor="descriptionEn">Description (English)</label>
          <textarea id="descriptionEn" className="input min-h-[110px]" value={v.descriptionEn} onChange={(e) => set("descriptionEn", e.target.value)} maxLength={2000} />
          <p className="mt-1 text-xs text-earth-700">Only describe what the seller has supplied and you can support. Do not claim the product treats, cures or prevents any illness, and do not add dosage.</p>
          {err("descriptionEn")}
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label" htmlFor="priceNaira">Seller-listed price (₦)</label>
            <input id="priceNaira" className="input" inputMode="decimal" value={v.priceNaira} onChange={(e) => set("priceNaira", e.target.value)} placeholder="e.g. 1500 (leave empty if unknown)" {...inv("priceNaira")} />
            {err("priceNaira")}
          </div>
          <div>
            <label className="label" htmlFor="availability">Availability</label>
            <select id="availability" className="input" value={v.availability} onChange={(e) => set("availability", e.target.value)}>
              <option value="available">Available</option>
              <option value="out-of-stock">Out of stock</option>
              <option value="enquire">Ask for availability</option>
            </select>
          </div>
        </div>
      </fieldset>

      <fieldset className="card space-y-4 p-4"><legend className="px-1 text-lg font-bold">Product photograph</legend>
        <div className="flex flex-wrap items-start gap-4">
          <div className="relative h-40 w-40 overflow-hidden rounded-xl border border-earth-600/20 bg-cream-100">
            {preview ? <Image src={preview} alt="Preview of the product photograph" fill sizes="160px" unoptimized={preview.endsWith(".svg")} className="object-cover" /> : <p className="flex h-full items-center justify-center p-2 text-center text-xs text-earth-700">No photograph</p>}
          </div>
          <div className="space-y-2">
            <label className="label" htmlFor="file">{v.image ? "Replace photograph" : "Upload photograph"}</label>
            <input ref={fileRef} id="file" type="file" accept="image/jpeg,image/png,image/webp" disabled={uploading} onChange={(e) => onFile(e.target.files?.[0])} className="block w-full text-sm file:mr-3 file:rounded-lg file:border-0 file:bg-herb-700 file:px-4 file:py-2.5 file:font-semibold file:text-white" />
            <p className="text-xs text-earth-700">JPEG, PNG or WebP. Photos are shrunk automatically. Only upload photographs you own or have written permission to use.</p>
            {uploading && <p role="status" className="text-sm font-semibold">Uploading…</p>}
            {uploadError && <p role="alert" className="text-sm font-semibold text-red-800">{uploadError}</p>}
            {v.image && <button type="button" onClick={removeImage} className="btn btn-secondary btn-sm">Remove photograph</button>}
            <p className="text-xs text-earth-700">The photograph is stored when you upload; it is attached to the product when you press Save.</p>
          </div>
        </div>
      </fieldset>

      <fieldset className="card space-y-4 p-4"><legend className="px-1 text-lg font-bold">Seller &amp; verified information (optional)</legend>
        <div className="grid gap-4 sm:grid-cols-2">
          <div><label className="label" htmlFor="sellerName">Seller name</label><input id="sellerName" className="input" value={v.sellerName} onChange={(e) => set("sellerName", e.target.value)} maxLength={120} /></div>
          <div><label className="label" htmlFor="sellerLocation">Seller location (broad area only)</label><input id="sellerLocation" className="input" value={v.sellerLocation} onChange={(e) => set("sellerLocation", e.target.value)} maxLength={120} /></div>
        </div>
        <div>
          <label className="label" htmlFor="whatsappNumber">WhatsApp number override (optional)</label>
          <input id="whatsappNumber" className="input" inputMode="numeric" value={v.whatsappNumber} onChange={(e) => set("whatsappNumber", e.target.value)} placeholder="2348012345678 (international format, no +)" {...inv("whatsappNumber")} />
          <p className="mt-1 text-xs text-earth-700">Leave empty to use the site-wide number from Settings.</p>
          {err("whatsappNumber")}
        </div>
        <div>
          <label className="label" htmlFor="ingredients">Ingredients (only if supplied and verified)</label>
          <textarea id="ingredients" className="input min-h-[80px]" value={v.ingredients} onChange={(e) => set("ingredients", e.target.value)} maxLength={1000} />
        </div>
        <div>
          <label className="label" htmlFor="regulatoryStatus">Regulatory information (only if YOU verified the exact product and registration)</label>
          <textarea id="regulatoryStatus" className="input min-h-[80px]" value={v.regulatoryStatus} onChange={(e) => set("regulatoryStatus", e.target.value)} maxLength={500} />
          <p className="mt-1 text-xs text-earth-700">Shown publicly. Leave empty unless independently verified (e.g. NAFDAC number checked against the official register).</p>
        </div>
        <div>
          <label className="label" htmlFor="internalNote">Internal verification note (PRIVATE — never shown publicly)</label>
          <textarea id="internalNote" className="input min-h-[80px]" value={v.internalNote} onChange={(e) => set("internalNote", e.target.value)} maxLength={2000} placeholder="Where the information came from, evidence seen, date checked…" />
        </div>
      </fieldset>

      <fieldset className="card space-y-3 p-4"><legend className="px-1 text-lg font-bold">Publication</legend>
        <label className="flex items-center gap-3"><input type="checkbox" className="h-6 w-6 accent-herb-700" checked={v.published} onChange={(e) => set("published", e.target.checked)} /><span><b>Published</b> — visible to visitors</span></label>
        <label className="flex items-center gap-3"><input type="checkbox" className="h-6 w-6 accent-herb-700" checked={v.featured} onChange={(e) => set("featured", e.target.checked)} /><span><b>Featured</b> — shown on the home page</span></label>
        <label className="flex items-center gap-3"><input type="checkbox" className="h-6 w-6 accent-herb-700" checked={v.isDemo} onChange={(e) => set("isDemo", e.target.checked)} /><span><b>DEMO / sample record</b> — shows a DEMO label and &ldquo;sample price&rdquo;. Untick for real products.</span></label>
      </fieldset>

      <div className="sticky bottom-0 -mx-4 flex flex-wrap items-center gap-3 border-t-2 border-herb-700 bg-cream-100 px-4 py-3">
        <button type="submit" disabled={pending || uploading} className="btn btn-primary">{pending ? "Saving…" : v.id ? "Save changes" : "Create product"}</button>
        <Link href="/admin/products" className="btn btn-secondary no-underline">Back to products</Link>
        {dirty && <span className="text-sm font-semibold text-earth-700">Unsaved changes</span>}
      </div>
    </form>
  );
}
