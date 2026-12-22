import type { Metadata } from "next";
import ContentPage from "@/components/ContentPage";
import { about } from "@/lib/content";
import { getLang, getSettings } from "@/lib/data";

export const metadata: Metadata = { title: "About" };

export default async function Page() {
  const [lang, settings] = await Promise.all([getLang(), getSettings()]);
  return <ContentPage content={about[lang]} site={settings.siteName} />;
}
