import Image from "next/image";
import Link from "next/link";
import { requireAdmin } from "@/lib/admin";
import RowActions from "@/components/admin/RowActions";
import { resolveImage } from "@/lib/images";
import { mapCategory } from "@/lib/mappers";
import { formatNaira } from "@/lib/text";

export const metadata = { title: "Products" };
export const dynamic = "force-dynamic";

const PAGE_SIZE = 10;
const SORTS: Record<string, { col: string; asc: boolean; label: string }> = {
  updated: { col: "updated_at", asc: false, label: "Recently updated" },
  newest: { col: "date_added", asc: false, label: "Newest added" },
  name: { col: "name_ha", asc: true, label: "Name A–Z" },
  "price-asc": { col: "price_naira", asc: true, label: "Price low–high" },
  "price-desc": { col: "price_naira", asc: false, label: "Price high–low" },
};

type SP = Promise<Record<string, string | string[] | undefined>>;
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";

export default async function AdminProducts({ searchParams }: { searchParams: SP }) {
  const sp = await searchParams;
  const { supabase } = await requireAdmin();
  const q = one(sp.q).replace(/[,()%*\\"]/g, " ").trim().slice(0, 80);
  const status = one(sp.status);
  const availability = one(sp.availability);
  const category = one(sp.category);
  const sortKey = SORTS[one(sp.sort)] ? one(sp.sort) : "updated";
  const page = Math.max(1, parseInt(one(sp.page)) || 1);

  let query = supabase.from("products").select("*", { count: "exact" });
  if (q) query = query.or(`name_ha.ilike.%${q}%,name_en.ilike.%${q}%,slug.ilike.%${q}%`);
  if (status === "published") query = query.eq("published", true);
  if (status === "draft") query = query.eq("published", false);
  if (status === "demo") query = query.eq("is_demo", true);
  if (["available", "out-of-stock", "enquire"].includes(availability)) query = query.eq("availability", availability);
  if (/^[a-z0-9-]+$/.test(category)) query = query.eq("category_slug", category);
  const s = SORTS[sortKey];
  query = query.order(s.col, { ascending: s.asc, nullsFirst: false }).range((page - 1) * PAGE_SIZE, page * PAGE_SIZE - 1);

  const [{ data, count, error }, { data: cats }] = await Promise.all([query, supabase.from("categories").select("*").order("sort_order")]);
  const categories = (cats ?? []).map(mapCategory);
  const total = count ?? 0;
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  const href = (p: number) => {
    const u = new URLSearchParams();
    if (q) u.set("q", q);
    if (status) u.set("status", status);
    if (availability) u.set("availability", availability);
    if (category) u.set("category", category);
    if (sortKey !== "updated") u.set("sort", sortKey);
    if (p > 1) u.set("page", String(p));
    const str = u.toString();
    return `/admin/products${str ? `?${str}` : ""}`;
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl font-bold">Products</h1>
        <Link href="/admin/products/new" className="btn btn-primary no-underline">Add new product</Link>
      </div>

      <form method="get" className="card grid gap-3 p-4 sm:grid-cols-2 lg:grid-cols-5">
        <div className="lg:col-span-2"><label htmlFor="q" className="label">Search</label><input id="q" name="q" defaultValue={q} className="input" placeholder="Hausa name, English name or slug" /></div>
        <div><label htmlFor="status" className="label">Status</label>
          <select id="status" name="status" defaultValue={status} className="input"><option value="">All</option><option value="published">Published</option><option value="draft">Draft / unpublished</option><option value="demo">Demo records</option></select></div>
        <div><label htmlFor="availability" className="label">Availability</label>
          <select id="availability" name="availability" defaultValue={availability} className="input"><option value="">All</option><option value="available">Available</option><option value="out-of-stock">Out of stock</option><option value="enquire">Ask for availability</option></select></div>
        <div><label htmlFor="category" className="label">Category</label>
          <select id="category" name="category" defaultValue={category} className="input"><option value="">All</option>{categories.map((c) => <option key={c.slug} value={c.slug}>{c.nameEn}</option>)}</select></div>
        <div><label htmlFor="sort" className="label">Sort by</label>
          <select id="sort" name="sort" defaultValue={sortKey} className="input">{Object.entries(SORTS).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}</select></div>
        <div className="flex items-end gap-2 lg:col-span-2"><button type="submit" className="btn btn-primary">Apply</button><Link href="/admin/products" className="btn btn-secondary no-underline">Reset</Link></div>
      </form>

      {error && <p role="alert" className="rounded-xl border-2 border-red-700 bg-red-50 p-3">Could not load products: {error.message}</p>}
      <p className="font-semibold" aria-live="polite">{total} product{total === 1 ? "" : "s"}</p>

      <div className="card overflow-x-auto">
        <table className="w-full min-w-[820px] text-left text-sm">
          <thead className="bg-cream-100"><tr><th className="p-3">Photo</th><th className="p-3">Product</th><th className="p-3">Price</th><th className="p-3">Status</th><th className="p-3">Actions</th></tr></thead>
          <tbody>
            {(data ?? []).map((p) => {
              const img = resolveImage(p.image);
              return (
                <tr key={p.id} className="border-t border-earth-600/10 align-top">
                  <td className="p-3"><div className="relative h-14 w-14 overflow-hidden rounded-lg bg-cream-100">{img && <Image src={img} alt="" fill sizes="56px" unoptimized={img.endsWith(".svg")} className="object-cover" />}</div></td>
                  <td className="p-3">
                    <Link href={`/admin/products/${p.id}/edit`} className="font-bold text-herb-800 underline">{p.name_ha}</Link>
                    {p.name_en && <div className="text-earth-700">{p.name_en}</div>}
                    <div className="text-xs text-earth-700">{p.slug}{p.is_demo && " · DEMO"}{p.featured && " · Featured"}</div>
                  </td>
                  <td className="p-3 whitespace-nowrap">{formatNaira(p.price_naira) ?? "—"}</td>
                  <td className="p-3"><div className="font-semibold">{p.published ? "Published" : "Draft"}</div><div className="text-earth-700">{p.availability === "out-of-stock" ? "Out of stock" : p.availability === "available" ? "Available" : "Ask for availability"}</div></td>
                  <td className="p-3"><div className="flex flex-col gap-2"><Link href={`/admin/products/${p.id}/edit`} className="btn btn-secondary btn-sm no-underline">Edit</Link><RowActions id={p.id} name={p.name_ha} published={p.published} availability={p.availability} /></div></td>
                </tr>
              );
            })}
            {(data ?? []).length === 0 && <tr><td colSpan={5} className="p-8 text-center text-earth-700">No products match these filters.</td></tr>}
          </tbody>
        </table>
      </div>

      <nav aria-label="Pagination" className="flex items-center justify-between gap-3">
        {page > 1 ? <Link href={href(page - 1)} className="btn btn-secondary btn-sm no-underline">← Previous</Link> : <span />}
        <span className="text-sm font-semibold">Page {page} of {pages}</span>
        {page < pages ? <Link href={href(page + 1)} className="btn btn-secondary btn-sm no-underline">Next →</Link> : <span />}
      </nav>
    </div>
  );
}
