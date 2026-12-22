import type { Metadata } from "next";
import { Mail, MapPin, Phone } from "lucide-react";
import WhatsAppButton from "@/components/WhatsAppButton";
import Disclaimer from "@/components/Disclaimer";
import { getLang, getSettings, siteUrl } from "@/lib/data";
import { getDict } from "@/lib/i18n";
import { generalWhatsAppUrl, reportWhatsAppUrl, waConfigFrom } from "@/lib/links";

export const metadata: Metadata = { title: "Contact" };

export default async function ContactPage() {
  const [lang, s] = await Promise.all([getLang(), getSettings()]);
  const t = getDict(lang);
  const wa = waConfigFrom(s, siteUrl());
  const hasDetails = Boolean(s.contactEmail || s.contactPhoneDisplay || s.contactLocation);
  return (
    <div className="container-page max-w-3xl py-8">
      <h1 className="text-3xl font-bold text-herb-900">{t.contact.title}</h1>
      <p className="mt-2 text-lg">{t.contact.intro}</p>

      <div className="mt-6 max-w-sm space-y-2">
        <WhatsAppButton href={generalWhatsAppUrl(wa, lang)} label={t.wa.general} lang={lang} />
        <p className="text-sm text-earth-700">{t.wa.explain}</p>
        <p className="text-sm font-medium">{t.wa.noHealthInfo}</p>
      </div>

      <section className="mt-8" aria-labelledby="det">
        <h2 id="det" className="sr-only">{t.contact.title}</h2>
        {hasDetails ? (
          <ul className="card space-y-3 p-4">
            {s.contactPhoneDisplay && <li className="flex gap-3"><Phone aria-hidden className="mt-1 h-5 w-5 shrink-0" /><span><b>{t.contact.phone}:</b> {s.contactPhoneDisplay}</span></li>}
            {s.contactEmail && <li className="flex gap-3"><Mail aria-hidden className="mt-1 h-5 w-5 shrink-0" /><span><b>{t.contact.email}:</b> <a className="underline" href={`mailto:${s.contactEmail}`}>{s.contactEmail}</a></span></li>}
            {s.contactLocation && <li className="flex gap-3"><MapPin aria-hidden className="mt-1 h-5 w-5 shrink-0" /><span><b>{t.contact.location}:</b> {s.contactLocation}</span></li>}
          </ul>
        ) : (
          <p className="rounded-2xl border-2 border-dashed border-earth-600/40 p-4">{t.contact.none}</p>
        )}
      </section>

      <section className="mt-8 rounded-2xl border border-earth-600/20 bg-white p-4" aria-labelledby="rep">
        <h2 id="rep" className="text-xl font-bold">{t.contact.reportTitle}</h2>
        <p className="mt-1">{t.contact.reportText}</p>
        <div className="mt-3 max-w-sm"><WhatsAppButton href={reportWhatsAppUrl(null, lang, wa)} label={t.contact.reportButton} lang={lang} variant="secondary" /></div>
      </section>

      <div className="mt-8"><Disclaimer lang={lang} compact /></div>
    </div>
  );
}
