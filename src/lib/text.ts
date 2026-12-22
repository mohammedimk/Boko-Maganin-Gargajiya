/** Remove control characters, collapse whitespace, trim. Used on all free-text input. */
export function cleanText(input: unknown, maxLen = 2000): string {
  if (typeof input !== "string") return "";
  // eslint-disable-next-line no-control-regex
  return input.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "").replace(/[ \t]+/g, " ").trim().slice(0, maxLen);
}

/** Single-line version (also removes newlines). */
export function cleanLine(input: unknown, maxLen = 200): string {
  return cleanText(input, maxLen * 2).replace(/\s*[\r\n]+\s*/g, " ").slice(0, maxLen);
}

const SLUG_MAP: Record<string, string> = {
  "ɓ": "b", "Ɓ": "b", "ɗ": "d", "Ɗ": "d", "ƙ": "k", "Ƙ": "k", "ƴ": "y", "Ƴ": "y",
};

/** URL-safe slug. Hausa hooked letters become their plain Latin counterparts. */
export function slugify(input: string): string {
  return input
    .replace(/[ɓƁɗƊƙƘƴƳ]/g, (c) => SLUG_MAP[c] ?? c)
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/['’`´]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80)
    .replace(/-+$/g, "");
}

export function formatNaira(value: number | null | undefined, locale = "en-NG"): string | null {
  if (value === null || value === undefined || Number.isNaN(value)) return null;
  const hasFraction = Math.round(value) !== value;
  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency: "NGN",
    minimumFractionDigits: hasFraction ? 2 : 0,
    maximumFractionDigits: 2,
  }).format(value);
}
