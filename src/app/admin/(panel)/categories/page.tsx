import { requireAdmin } from "@/lib/admin";
import CategoryManager from "@/components/admin/CategoryManager";
import { mapCategory } from "@/lib/mappers";

export const metadata = { title: "Categories" };
export const dynamic = "force-dynamic";

export default async function CategoriesPage() {
  const { supabase } = await requireAdmin();
  const { data } = await supabase.from("categories").select("*").order("sort_order");
  return (
    <div className="space-y-4">
      <h1 className="text-3xl font-bold">Categories</h1>
      <p className="max-w-2xl text-sm">Edit the example categories to match what you actually sell. Having a category does not mean every product in it is lawful or safe: review each listing.</p>
      <CategoryManager categories={(data ?? []).map(mapCategory)} />
    </div>
  );
}
