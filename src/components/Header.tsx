import Image from "next/image";
import Link from "next/link";
import type { Category, Lang, SiteSettings } from "@/lib/types";
import { getDict } from "@/lib/i18n";
import LanguageSwitch from "./LanguageSwitch";
import MobileNav from "./MobileNav";
import SearchForm from "./SearchForm";

export default function Header({ lang, settings, categories }: { lang: Lang; settings: SiteSettings; categories: Category[] }) {
  const t = getDict(lang);
  const links = [
    { href: "/", label: t.nav.home },
    { href: "/catalogue", label: t.nav.catalogue },
    { href: "/about", label: t.nav.about },
    { href: "/safety", label: t.nav.safety },
    { href: "/contact", label: t.nav.contact },
  ];
  const catLinks = categories.map((c) => ({ href: `/catalogue?category=${encodeURIComponent(c.slug)}`, label: lang === "ha" ? c.nameHa : c.nameEn }));
  return (
    <header className="sticky top-0 z-30 border-b border-earth-600/20 bg-cream-50/95 backdrop-blur">
      <div className="container-page relative flex items-center justify-between gap-3 py-2">
        <Link href="/" className="flex items-center gap-3 no-underline" aria-label={`${settings.siteName} — ${t.nav.home}`}>
          <Image src="/brand/logo-small.webp" alt="" width={72} height={48} priority className="h-12 w-[72px] rounded-md object-contain" />
          <span className="hidden font-display text-lg font-bold leading-tight text-herb-900 sm:inline sm:text-xl">{settings.siteName}</span>
        </Link>
        <nav aria-label={t.nav.menu} className="hidden items-center gap-1 lg:flex">
          {links.map((l) => (
            <Link key={l.href} href={l.href} className="rounded-lg px-3 py-2 font-semibold hover:bg-herb-50">{l.label}</Link>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <div className="hidden w-64 xl:block"><SearchForm lang={lang} id="header-search" /></div>
          <LanguageSwitch lang={lang} />
          <MobileNav links={links} categories={catLinks} menuLabel={t.nav.menu} closeLabel={t.nav.closeMenu} categoriesLabel={t.nav.categories}>
            <SearchForm lang={lang} id="mobile-search" />
          </MobileNav>
        </div>
      </div>
      <nav aria-label={t.nav.categories} className="hidden border-t border-earth-600/10 bg-herb-900 lg:block">
        <ul className="container-page flex flex-wrap gap-x-1 py-1">
          {catLinks.map((c) => (
            <li key={c.href}><Link href={c.href} className="inline-block rounded-md px-3 py-1.5 text-sm font-semibold text-white hover:bg-herb-700">{c.label}</Link></li>
          ))}
        </ul>
      </nav>
    </header>
  );
}
