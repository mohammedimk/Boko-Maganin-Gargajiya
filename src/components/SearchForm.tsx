import { Search } from "lucide-react";
import type { Lang } from "@/lib/types";
import { getDict } from "@/lib/i18n";

/** No-JavaScript search: submits to /catalogue?q=… where live filtering takes over. */
export default function SearchForm({ lang, id, large = false }: { lang: Lang; id: string; large?: boolean }) {
  const t = getDict(lang);
  return (
    <form action="/catalogue" method="get" role="search" className="flex w-full gap-2">
      <label htmlFor={id} className="sr-only">{t.search.label}</label>
      <input id={id} name="q" type="search" autoComplete="off" enterKeyHint="search" placeholder={t.search.placeholder} className={`input ${large ? "min-h-[56px] text-lg" : ""}`} />
      <button type="submit" className={`btn btn-primary shrink-0 ${large ? "min-h-[56px] px-6" : ""}`}>
        <Search aria-hidden className="h-5 w-5" />
        <span className="sr-only sm:not-sr-only">{t.search.button}</span>
      </button>
    </form>
  );
}
