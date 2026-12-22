import { requireAdmin } from "@/lib/admin";

export const metadata = { title: "Export / backup" };

export default async function ExportPage() {
  await requireAdmin();
  return (
    <div className="max-w-2xl space-y-4">
      <h1 className="text-3xl font-bold">Export / backup</h1>
      <p>Download every product (including drafts and private verification notes) as a backup. Keep these files private.</p>
      <div className="flex flex-wrap gap-3">
        <a href="/admin/export/download?format=csv" className="btn btn-primary no-underline">Download CSV</a>
        <a href="/admin/export/download?format=json" className="btn btn-secondary no-underline">Download JSON</a>
      </div>
      <p className="text-sm">The JSON file uses the same shape as <code>data/products.sample.json</code>, so it can be re-imported with <code>npm run seed -- your-file.json</code>. Photographs are not inside the export; they stay in Supabase Storage (see docs/BACKUP.md).</p>
    </div>
  );
}
