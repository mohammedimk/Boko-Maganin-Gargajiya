import { z } from "zod";
import { AVAILABILITY_VALUES } from "./types";
import { cleanLine, cleanText, slugify } from "./text";
import { normalizePhone } from "./whatsapp";
import { ALLOWED_IMAGE_TYPES, MAX_UPLOAD_BYTES } from "@/config/site";

const optLine = (max: number) =>
  z.preprocess((v) => { const s = cleanLine(v, max + 1); return s === "" ? null : s; }, z.string().max(max).nullable());
const optText = (max: number) =>
  z.preprocess((v) => { const s = cleanText(v, max + 1); return s === "" ? null : s; }, z.string().max(max).nullable());

/** Accepts "", "1500", "1,500", "1500.50"; returns number | null */
export function parsePrice(v: unknown): number | null | "invalid" {
  if (v === null || v === undefined) return null;
  const s = String(v).replace(/[,\s₦]/g, "").replace(/^NGN/i, "");
  if (s === "") return null;
  if (!/^\d+(\.\d{1,2})?$/.test(s)) return "invalid";
  const n = Number(s);
  return n >= 0 && n <= 100_000_000 ? n : "invalid";
}

export const IMAGE_REGEX = /^(products\/[A-Za-z0-9._-]+|\/demo\/[A-Za-z0-9._-]+)$/;
export const SLUG_REGEX = /^[a-z0-9]+(-[a-z0-9]+)*$/;

export const productInputSchema = z.object({
  slug: z.preprocess((v) => slugify(cleanLine(v, 120)), z.string().max(80)).optional(),
  nameHa: z.preprocess((v) => cleanLine(v, 121), z.string().min(1, "Hausa name is required").max(120, "Hausa name is too long (max 120)")),
  nameEn: optLine(120),
  alternateNames: z.preprocess((v) => {
    if (Array.isArray(v)) return v.map((x) => cleanLine(x, 61)).filter(Boolean);
    return String(v ?? "").split(/[,\n;]+/).map((x) => cleanLine(x, 61)).filter(Boolean);
  }, z.array(z.string().max(60, "Each alternate name must be 60 characters or fewer")).max(25, "Too many alternate names (max 25)")),
  category: z.preprocess((v) => { const s = cleanLine(v, 80); return s === "" ? null : s; }, z.string().regex(SLUG_REGEX, "Invalid category").nullable()),
  descriptionHa: optText(2000),
  descriptionEn: optText(2000),
  image: z.preprocess((v) => { const s = typeof v === "string" ? v.trim() : ""; return s === "" ? null : s; }, z.string().regex(IMAGE_REGEX, "Invalid image reference").nullable()),
  priceNaira: z.preprocess(parsePrice, z.union([z.number().min(0).max(100_000_000), z.null()]), { message: "Price must be a number like 1500 or 1500.50" }),
  availability: z.enum(AVAILABILITY_VALUES as [string, ...string[]], { message: "Choose an availability" }),
  sellerName: optLine(120),
  sellerLocation: optLine(120),
  whatsappNumber: z.preprocess((v) => {
    const s = cleanLine(v, 40);
    if (s === "") return null;
    return normalizePhone(s) ?? "INVALID";
  }, z.string().regex(/^[1-9][0-9]{7,14}$/, "Use international format, digits only, e.g. 2348012345678 (no +, no leading 0)").nullable()),
  ingredients: optText(1000),
  regulatoryStatus: optText(500),
  internalNote: optText(2000),
  featured: z.coerce.boolean().default(false),
  published: z.coerce.boolean().default(false),
  isDemo: z.coerce.boolean().default(false),
});

export type ProductInput = z.infer<typeof productInputSchema>;

/** Converts checkbox-style form values ("on"/"true"/missing) into booleans before validation. */
export function rawFromFormData(fd: FormData): Record<string, unknown> {
  const raw: Record<string, unknown> = {};
  for (const [k, v] of fd.entries()) if (typeof v === "string") raw[k] = v;
  for (const k of ["featured", "published", "isDemo"]) raw[k] = raw[k] === "on" || raw[k] === "true";
  return raw;
}

export type FieldErrors = Record<string, string>;

export function validateProduct(raw: Record<string, unknown>): { ok: true; data: ProductInput } | { ok: false; errors: FieldErrors } {
  const r = productInputSchema.safeParse(raw);
  if (r.success) return { ok: true, data: r.data };
  const errors: FieldErrors = {};
  for (const issue of r.error.issues) {
    const key = String(issue.path[0] ?? "form");
    if (!errors[key]) errors[key] = issue.message;
  }
  return { ok: false, errors };
}

export const settingsSchema = z.object({
  siteName: z.preprocess((v) => cleanLine(v, 81), z.string().min(1, "Site name is required").max(80)),
  whatsappNumber: z.preprocess((v) => {
    const s = cleanLine(v, 40);
    if (s === "") return null;
    return normalizePhone(s) ?? "INVALID";
  }, z.string().regex(/^[1-9][0-9]{7,14}$/, "Use international format, digits only, e.g. 2348012345678").nullable()),
  defaultLanguage: z.enum(["ha", "en"]),
  contactEmail: z.preprocess((v) => { const s = cleanLine(v, 121); return s === "" ? null : s; }, z.string().email("Enter a valid email").max(120).nullable()),
  contactPhoneDisplay: optLine(40),
  contactLocation: optLine(160),
  waTemplateHa: optText(600),
  waTemplateEn: optText(600),
});

export const categorySchema = z.object({
  slug: z.preprocess((v) => slugify(cleanLine(v, 80)), z.string().min(1, "Slug is required").max(60)),
  nameHa: z.preprocess((v) => cleanLine(v, 81), z.string().min(1, "Hausa name is required").max(80)),
  nameEn: z.preprocess((v) => cleanLine(v, 81), z.string().min(1, "English name is required").max(80)),
  sortOrder: z.preprocess((v) => { const n = Number(v); return Number.isFinite(n) ? Math.trunc(n) : 0; }, z.number().int().min(0).max(9999)),
});

export interface ImageCheck { ok: boolean; error?: string; ext?: "jpg" | "png" | "webp" }

/** Validates an uploaded image by declared type, size AND magic bytes (cannot be spoofed by renaming). */
export function checkImageBytes(bytes: Uint8Array, declaredType: string, size: number): ImageCheck {
  if (size <= 0) return { ok: false, error: "The file is empty." };
  if (size > MAX_UPLOAD_BYTES) return { ok: false, error: `The image is too large (${(size / 1048576).toFixed(1)} MB). Maximum is ${MAX_UPLOAD_BYTES / 1048576} MB.` };
  if (!(ALLOWED_IMAGE_TYPES as readonly string[]).includes(declaredType)) return { ok: false, error: "Only JPEG, PNG or WebP images are allowed." };
  const b = bytes;
  const isJpg = b.length > 3 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff;
  const isPng = b.length > 8 && b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47;
  const isWebp = b.length > 12 && String.fromCharCode(...b.slice(0, 4)) === "RIFF" && String.fromCharCode(...b.slice(8, 12)) === "WEBP";
  if (isJpg) return { ok: true, ext: "jpg" };
  if (isPng) return { ok: true, ext: "png" };
  if (isWebp) return { ok: true, ext: "webp" };
  return { ok: false, error: "The file content is not a valid JPEG, PNG or WebP image." };
}
