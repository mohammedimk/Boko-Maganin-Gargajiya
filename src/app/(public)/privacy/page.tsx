import type { Metadata } from "next";
import ContentPage from "@/components/ContentPage";
import { privacy } from "@/lib/content";
import { getLang, getSettings } from "@/lib/data";

export const metadata: Metadata = { title: "Privacy" };

export default async function Page() {
  const [lang, settings] = await Promise.all([getLang(), getSettings()]);
  return <ContentPage content={privacy[lang]} site={settings.siteName} />;
}
