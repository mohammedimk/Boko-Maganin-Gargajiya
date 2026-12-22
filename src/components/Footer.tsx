import Image from "next/image";
import Link from "next/link";
import { Mail, MapPin, Phone } from "lucide-react";
import type { Lang, SiteSettings } from "@/lib/types";
import { getDict } from "@/lib/i18n";
import type { WaConfig } from "@/lib/links";
import { generalWhatsAppUrl } from "@/lib/links";
import WhatsAppButton from "./WhatsAppButton";

export default function Footer({ lang, settings, wa, demo }: { lang: Lang; settings: SiteSettings; wa: WaConfig; demo: boolean }) {
  const t = getDict(lang);
  return (
    <footer className="mt-16 bg-herb-900 text-cream-50">
      <div className="container-page grid gap-8 py-10 md:grid-cols-3">
        <div>
          <Image src="/brand/logo-small.webp" alt={settings.siteName} width={144} height={96} className="h-20 w-auto rounded-xl bg-white p-1" />
          <p className="mt-3 max-w-xs text-sm">{t.footer.about}</p>
        </div>
        <nav aria-label={t.footer.links}>
          <h2 className="font-display text-lg font-bold">{t.footer.links}</h2>
          <ul className="mt-2 space-y-1.5">
            {[["/catalogue", t.nav.catalogue], ["/about", t.nav.about], ["/safety", t.nav.safety], ["/privacy", t.nav.privacy], ["/contact", t.nav.contact]].map(([h, l]) => (
              <li key={h}><Link href={h} className="text-cream-50 underline-offset-4 hover:underline">{l}</Link></li>
            ))}
          </ul>
        </nav>
        <div>
          <h2 className="font-display text-lg font-bold">{t.footer.contact}</h2>
          <ul className="mt-2 space-y-2 text-sm">
            {settings.contactPhoneDisplay && <li className="flex gap-2"><Phone aria-hidden className="mt-0.5 h-4 w-4 shrink-0" />{settings.contactPhoneDisplay}</li>}
            {settings.contactEmail && <li className="flex gap-2"><Mail aria-hidden className="mt-0.5 h-4 w-4 shrink-0" /><a href={`mailto:${settings.contactEmail}`} className="underline">{settings.contactEmail}</a></li>}
            {settings.contactLocation && <li className="flex gap-2"><MapPin aria-hidden className="mt-0.5 h-4 w-4 shrink-0" />{settings.contactLocation}</li>}
          </ul>
          <div className="mt-3 max-w-xs"><WhatsAppButton href={generalWhatsAppUrl(wa, lang)} label={t.wa.general} lang={lang} variant="secondary" size="sm" /></div>
        </div>
      </div>
      <div className="border-t border-white/20">
        <div className="container-page py-4 pb-24 text-xs leading-relaxed sm:pb-4">
          <p>{t.disclaimer.text}</p>
          {demo && <p className="mt-1 font-bold">{t.footer.demoNotice}</p>}
          <p className="mt-2">© {new Date().getFullYear()} {settings.siteName}. {t.footer.rights}</p>
        </div>
      </div>
    </footer>
  );
}
