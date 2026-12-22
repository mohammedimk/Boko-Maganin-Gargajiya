/**
 * Fallback defaults ONLY.
 *
 * The live site name, WhatsApp number, default language and contact details are stored in the
 * Supabase `settings` table and edited in  Admin > Settings.  That is the ONE place to change the
 * WhatsApp number. These values are used only when Supabase is not configured/reachable
 * (for example during first local run, in "demo mode").
 *
 * Do NOT put a real number here. Leave whatsappNumber empty.
 */
export const siteDefaults = {
  siteName: "Maganin Gargajiya",
  /** International format, digits only, no "+": e.g. 2348012345678 (example format only) */
  whatsappNumber: "",
  defaultLanguage: "ha" as "ha" | "en",
  contactEmail: "",
  contactPhoneDisplay: "",
  contactLocation: "",
};

export const PRODUCT_IMAGE_BUCKET = "product-images";
export const MAX_UPLOAD_BYTES = 3 * 1024 * 1024; // 3 MB after compression
export const MAX_SOURCE_BYTES = 12 * 1024 * 1024; // 12 MB raw photo accepted in the browser before compression
export const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"] as const;
export const LANG_COOKIE = "mg_lang";
