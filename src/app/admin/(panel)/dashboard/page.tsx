import Link from "next/link";
import { requireAdmin } from "@/lib/admin";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const { supabase } = await requireAdmin();
  const count = async (f: (q: ReturnType<typeof base>) => ReturnType<typeof base>) => {
    const { count } = await f(base());
    return count ?? 0;
  };
  function base() { return supabase.from("products").select("id", { count: "exact", head: true }); }
  const [total, published, drafts, out, demo] = await Promise.all([
    count((q) => q),
    count((q) => q.eq("published", true)),
    count((q) => q.eq("published", false)),
    count((q) => q.eq("availability", "out-of-stock")),
    count((q) => q.eq("is_demo", true)),
  ]);
  const { data: audit } = await supabase.from("audit_log").select("*").order("at", { ascending: false }).limit(15);
  const stats: [string, number][] = [["Total products", total], ["Published", published], ["Drafts / unpublished", drafts], ["Out of stock", out]];

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl font-bold">Overview</h1>
        <Link href="/admin/products/new" className="btn btn-primary no-underline">Add new product</Link>
      </div>
      <ul className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {stats.map(([l, n]) => (
          <li key={l} className="card p-4"><p className="text-3xl font-bold text-herb-800">{n}</p><p className="text-sm font-semibold">{l}</p></li>
        ))}
      </ul>
      {demo > 0 && (
        <p role="status" className="rounded-xl border-2 border-gold-500 bg-gold-300/30 p-3 font-semibold">
          {demo} product(s) are DEMO records. Replace or delete them before launch (Products → filter &ldquo;Demo&rdquo;).
        </p>
      )}
      <section aria-labelledby="audit">
        <h2 id="audit" className="text-xl font-bold">Recent activity (audit log)</h2>
        <div className="card mt-3 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-cream-100"><tr><th className="p-3">When (UTC)</th><th className="p-3">Admin</th><th className="p-3">Action</th><th className="p-3">Item</th></tr></thead>
            <tbody>
              {(audit ?? []).map((a) => (
                <tr key={a.id} className="border-t border-earth-600/10">
                  <td className="p-3 whitespace-nowrap">{new Date(a.at).toISOString().replace("T", " ").slice(0, 16)}</td>
                  <td className="p-3">{a.admin_email ?? "system / seed"}</td>
                  <td className="p-3">{a.action}</td>
                  <td className="p-3">{a.summary ?? a.entity}</td>
                </tr>
              ))}
              {(audit ?? []).length === 0 && <tr><td colSpan={4} className="p-4 text-center text-earth-700">No activity yet.</td></tr>}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
