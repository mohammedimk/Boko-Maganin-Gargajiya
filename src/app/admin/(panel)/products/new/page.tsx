import { requireAdmin } from "@/lib/admin";
import ProductForm, { EMPTY_PRODUCT } from "@/components/admin/ProductForm";
import { mapCategory } from "@/lib/mappers";

export const metadata = { title: "New product" };

export default async function NewProductPage() {
  const { supabase } = await requireAdmin();
  const { data } = await supabase.from("categories").select("*").order("sort_order");
  return (
    <div>
      <h1 className="mb-4 text-3xl font-bold">Add new product</h1>
      <ProductForm initial={EMPTY_PRODUCT} categories={(data ?? []).map(mapCategory)} />
    </div>
  );
}
