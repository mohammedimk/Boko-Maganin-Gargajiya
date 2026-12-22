// Seeds / imports products from a JSON file into Supabase.
//
//   npm run seed                      -> imports data/products.sample.json (DEMO data)
//   npm run seed -- data/my.json      -> imports your own file (same shape; see data/product.template.json)
//
// Needs NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in .env.local (run on your own computer only).
// Existing rows with the same slug are updated (upsert). Nothing is deleted.
import { readFileSync, existsSync } from "node:fs";

function loadEnv(file) {
  if (!existsSync(file)) return;
  for (const line of readFileSync(file, "utf8").split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
    if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^["']|["']$/g, "");
  }
}
loadEnv(".env.local");
loadEnv(".env");

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !key) {
  console.error("Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in .env.local");
  process.exit(1);
}

const file = process.argv[2] || "data/products.sample.json";
const items = JSON.parse(readFileSync(file, "utf8"));
if (!Array.isArray(items)) {
  console.error("The JSON file must contain an array of products.");
  process.exit(1);
}

const SLUG = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const AVAIL = new Set(["available", "out-of-stock", "enquire"]);
const rows = [];
const notes = [];
for (const [i, p] of items.entries()) {
  const where = `item ${i + 1} (${p.slug || "no slug"})`;
  if (!p.slug || !SLUG.test(p.slug)) throw new Error(`${where}: invalid slug`);
  if (!p.nameHa) throw new Error(`${where}: nameHa is required`);
  if (!AVAIL.has(p.availability)) throw new Error(`${where}: invalid availability`);
  rows.push({
    slug: p.slug,
    name_ha: p.nameHa,
    name_en: p.nameEn ?? null,
    alternate_names: p.alternateNames ?? [],
    category_slug: p.category ?? null,
    description_ha: p.descriptionHa ?? null,
    description_en: p.descriptionEn ?? null,
    image: p.image ?? null,
    price_naira: p.priceNaira ?? null,
    availability: p.availability,
    seller_name: p.sellerName ?? null,
    seller_location: p.sellerLocation ?? null,
    whatsapp_number: p.whatsappNumber ?? null,
    ingredients: p.ingredients ?? null,
    regulatory_status: p.regulatoryStatus ?? null,
    featured: !!p.featured,
    published: !!p.published,
    is_demo: !!p.isDemo,
    date_added: p.dateAdded ?? new Date().toISOString(),
  });
  notes.push({ slug: p.slug, note: p.sourceOrVerificationNote ?? null });
}

const headers = {
  apikey: key,
  Authorization: `Bearer ${key}`,
  "Content-Type": "application/json",
};

const res = await fetch(`${url}/rest/v1/products?on_conflict=slug`, {
  method: "POST",
  headers: { ...headers, Prefer: "resolution=merge-duplicates,return=representation" },
  body: JSON.stringify(rows),
});
if (!res.ok) {
  console.error("Import failed:", res.status, await res.text());
  process.exit(1);
}
const saved = await res.json();
const idBySlug = new Map(saved.map((r) => [r.slug, r.id]));
const noteRows = notes
  .filter((n) => n.note && idBySlug.has(n.slug))
  .map((n) => ({ product_id: idBySlug.get(n.slug), note: n.note }));
if (noteRows.length) {
  const r2 = await fetch(`${url}/rest/v1/product_internal_notes?on_conflict=product_id`, {
    method: "POST",
    headers: { ...headers, Prefer: "resolution=merge-duplicates" },
    body: JSON.stringify(noteRows),
  });
  if (!r2.ok) console.error("Notes import failed:", r2.status, await r2.text());
}
console.log(`Imported ${saved.length} product(s) from ${file}.`);
