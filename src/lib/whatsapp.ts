import type { Lang } from "./types";
import { cleanLine } from "./text";

/**
 * WhatsApp click-to-chat helpers.
 * Format: https://wa.me/{PHONE}?text={URL_ENCODED_MESSAGE}
 * PHONE = international format, digits only, no "+" (example format only: 2348012345678).
 */

/** Strips spaces, dashes, brackets and a leading "+" / "00". Returns null if the result is not a valid number. */
export function normalizePhone(input: string | null | undefined): string | null {
  if (!input) return null;
  let s = input.trim().replace(/[\s\-().]/g, "");
  if (s.startsWith("+")) s = s.slice(1);
  else if (s.startsWith("00")) s = s.slice(2);
  return /^[1-9][0-9]{7,14}$/.test(s) ? s : null;
}

export function isValidPhone(input: string | null | undefined): boolean {
  return normalizePhone(input) !== null;
}

export const DEFAULT_TEMPLATES: Record<Lang, string> = {
  en: "Hello, I found {product} on your website. Please confirm its current price, availability, product details and how I can place an order.\nReference: {ref}\n{url}",
  ha: "Assalamu alaikum, na ga {product} a shafinku. Don Allah ku tabbatar min da farashinsa na yanzu, ko yana nan, bayanan samfurin, da yadda zan yi oda.\nLamba: {ref}\n{url}",
};

export const DEFAULT_REPORT_TEMPLATES: Record<Lang, string> = {
  en: "Hello, I want to report a listing on your website: {product} (reference {ref}). {url}\nReason: ",
  ha: "Assalamu alaikum, ina so in kai rahoto game da wani samfuri a shafinku: {product} (lamba {ref}). {url}\nDalili: ",
};

export const MAX_MESSAGE_LENGTH = 1000;

export interface MessageVars {
  product: string;
  ref: string;
  url?: string;
}

/** Replaces {product}, {ref}, {url}. Unknown placeholders are left as they are. */
export function fillTemplate(template: string, vars: MessageVars): string {
  const map: Record<string, string> = {
    product: cleanLine(vars.product, 160),
    ref: cleanLine(vars.ref, 80),
    url: vars.url ? cleanLine(vars.url, 300) : "",
  };
  const lines = template.split("\n").flatMap((line) => {
    const out = line.replace(/\{(product|ref|url)\}/g, (_, k: string) => map[k] ?? "").trimEnd();
    // Drop a line that only existed to hold a placeholder which turned out empty (e.g. {url}).
    return out === "" && line.trim() !== "" ? [] : [out];
  });
  return lines.join("\n").trim().slice(0, MAX_MESSAGE_LENGTH);
}

export function buildMessage(opts: { lang: Lang; vars: MessageVars; template?: string | null; report?: boolean }): string {
  const fallback = opts.report ? DEFAULT_REPORT_TEMPLATES[opts.lang] : DEFAULT_TEMPLATES[opts.lang];
  const tpl = opts.template && opts.template.trim() ? opts.template : fallback;
  return fillTemplate(tpl, opts.vars);
}

/** Returns null (never a broken link) when the number is invalid. */
export function buildWhatsAppUrl(phone: string | null | undefined, message?: string): string | null {
  const p = normalizePhone(phone);
  if (!p) return null;
  const base = `https://wa.me/${p}`;
  return message ? `${base}?text=${encodeURIComponent(message)}` : base;
}

export function productUrl(siteUrl: string | undefined, slug: string): string {
  if (!siteUrl) return "";
  return `${siteUrl.replace(/\/+$/, "")}/products/${encodeURIComponent(slug)}`;
}
