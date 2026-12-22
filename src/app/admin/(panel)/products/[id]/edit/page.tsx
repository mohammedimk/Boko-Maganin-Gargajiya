import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/admin";
import ProductForm, { type ProductFormValues } from "@/components/admin/ProductForm";
import { mapCategory } from "@/lib/mappers";

export const metadata = { title: "Edit product" };

export default async function EditProductPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const { supabase } = await requireAdmin();
  const [{ data: p }, { data: note }, { data: cats }] = await Promise.all([
    supabase.from("products").select("*").eq("id", id).maybeSingle(),
    supabase.from("product_internal_notes").select("note").eq("product_id", id).maybeSingle(),
    supabase.from("categories").select("*").order("sort_order"),
  ]);
  if (!p) notFound();
  const initial: ProductFormValues = {
    id: p.id, slug: p.slug, nameHa: p.name_ha, nameEn: p.name_en ?? "", alternateNames: (p.alternate_names ?? []).join(", "),
    category: p.category_slug ?? "", descriptionHa: p.description_ha ?? "", descriptionEn: p.description_en ?? "", image: p.image ?? "",
    priceNaira: p.price_naira === null ? "" : String(p.price_naira), availability: p.availability, sellerName: p.seller_name ?? "",
    sellerLocation: p.seller_location ?? "", whatsappNumber: p.whatsapp_number ?? "", ingredients: p.ingredients ?? "",
    regulatoryStatus: p.regulatory_status ?? "", internalNote: note?.note ?? "", featured: p.featured, published: p.published, isDemo: p.is_demo,
  };
  return (
    <div>
      <h1 className="mb-4 text-3xl font-bold">Edit: {p.name_ha}</h1>
      <ProductForm initial={initial} categories={(cats ?? []).map(mapCategory)} />
    </div>
  );
}
