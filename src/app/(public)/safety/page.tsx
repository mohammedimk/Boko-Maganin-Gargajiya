import type { Metadata } from "next";
import ContentPage from "@/components/ContentPage";
import Disclaimer from "@/components/Disclaimer";
import { safety } from "@/lib/content";
import { getLang, getSettings } from "@/lib/data";

export const metadata: Metadata = { title: "Safety notice and disclaimer" };

export default async function Page() {
  const [lang, settings] = await Promise.all([getLang(), getSettings()]);
  return (
    <ContentPage content={safety[lang]} site={settings.siteName}>
      <div className="mt-8"><Disclaimer lang={lang} compact /></div>
    </ContentPage>
  );
}
