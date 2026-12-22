import Link from "next/link";
import { getLang } from "@/lib/data";
import { getDict } from "@/lib/i18n";

export default async function NotFound() {
  const lang = await getLang();
  const t = getDict(lang);
  return (
    <main className="container-page max-w-xl py-20 text-center">
      <p className="font-display text-6xl font-bold text-herb-700" aria-hidden>404</p>
      <h1 className="mt-2 text-3xl font-bold">{t.states.notFoundTitle}</h1>
      <p className="mt-3">{t.states.notFoundText}</p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Link href="/" className="btn btn-primary no-underline">{t.states.goHome}</Link>
        <Link href="/catalogue" className="btn btn-secondary no-underline">{t.nav.catalogue}</Link>
      </div>
    </main>
  );
}
