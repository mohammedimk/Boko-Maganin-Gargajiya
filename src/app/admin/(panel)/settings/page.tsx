import { requireAdmin } from "@/lib/admin";
import SettingsForm from "@/components/admin/SettingsForm";
import { mapSettings } from "@/lib/mappers";

export const metadata = { title: "Settings" };
export const dynamic = "force-dynamic";

export default async function SettingsPage() {
  const { supabase } = await requireAdmin();
  const { data } = await supabase.from("settings").select("*").eq("id", 1).maybeSingle();
  return (
    <div>
      <h1 className="mb-4 text-3xl font-bold">Settings</h1>
      <SettingsForm initial={mapSettings(data)} />
    </div>
  );
}
