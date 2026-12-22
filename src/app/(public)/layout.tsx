import Footer from "@/components/Footer";
import Header from "@/components/Header";
import FloatingWhatsApp from "@/components/FloatingWhatsApp";
import DemoBanner from "@/components/DemoBanner";
import { getCategories, getLang, getSettings, isDemoMode, siteUrl } from "@/lib/data";
import { generalWhatsAppUrl, waConfigFrom } from "@/lib/links";
import { getDict } from "@/lib/i18n";

export default async function PublicLayout({ children }: { children: React.ReactNode }) {
  const [lang, settings, categories] = await Promise.all([getLang(), getSettings(), getCategories()]);
  const wa = waConfigFrom(settings, siteUrl());
  const t = getDict(lang);
  const demo = isDemoMode();
  return (
    <>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-2 focus:top-2 focus:z-50 focus:rounded-lg focus:bg-white focus:px-4 focus:py-2 focus:font-bold">{t.skip}</a>
      {demo && <DemoBanner lang={lang} />}
      <Header lang={lang} settings={settings} categories={categories} />
      <main id="main" tabIndex={-1} className="outline-none">{children}</main>
      <Footer lang={lang} settings={settings} wa={wa} demo={demo} />
      <FloatingWhatsApp href={generalWhatsAppUrl(wa, lang)} lang={lang} />
    </>
  );
}
