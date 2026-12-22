import { NextResponse } from "next/server";
import { getAdmin } from "@/lib/admin";

export const dynamic = "force-dynamic";

/** Prevents spreadsheet formula injection when a CSV is opened in Excel/Sheets. */
function cell(v: unknown): string {
  let s = v === null || v === undefined ? "" : Array.isArray(v) ? v.join("; ") : String(v);
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  return `"${s.replace(/"/g, '""')}"`;
}

export async function GET(request: Request) {
  const admin = await getAdmin();
  if (!admin) return NextResponse.json({ error: "Not authorised" }, { status: 401 });
  const format = new URL(request.url).searchParams.get("format") === "json" ? "json" : "csv";

  const [{ data: products, error }, { data: notes }] = await Promise.all([
    admin.supabase.from("products").select("*").order("date_added", { ascending: false }).limit(10000),
    admin.supabase.from("product_internal_notes").select("*"),
  ]);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  const noteBy = new Map((notes ?? []).map((n) => [n.product_id, n.note]));

  const rows = (products ?? []).map((p) => ({
    slug: p.slug, nameHa: p.name_ha, nameEn: p.name_en, alternateNames: p.alternate_names ?? [], category: p.category_slug,
    descriptionHa: p.description_ha, descriptionEn: p.description_en, image: p.image, priceNaira: p.price_naira,
    availability: p.availability, sellerName: p.seller_name, sellerLocation: p.seller_location, whatsappNumber: p.whatsapp_number,
    ingredients: p.ingredients, regulatoryStatus: p.regulatory_status, sourceOrVerificationNote: noteBy.get(p.id) ?? null,
    featured: p.featured, dateAdded: p.date_added, published: p.published, isDemo: p.is_demo,
  }));
  const stamp = new Date().toISOString().slice(0, 10);
  const headers = { "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" };

  if (format === "json") {
    return new NextResponse(JSON.stringify(rows, null, 2), { headers: { ...headers, "Content-Type": "application/json; charset=utf-8", "Content-Disposition": `attachment; filename="products-${stamp}.json"` } });
  }
  const cols = Object.keys(rows[0] ?? { slug: "" });
  const csv = "\uFEFF" + [cols.map(cell).join(","), ...rows.map((r) => cols.map((c) => cell((r as Record<string, unknown>)[c])).join(","))].join("\r\n");
  return new NextResponse(csv, { headers: { ...headers, "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": `attachment; filename="products-${stamp}.csv"` } });
}
