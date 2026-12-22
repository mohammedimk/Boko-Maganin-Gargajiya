import Link from "next/link";
import { TriangleAlert } from "lucide-react";
import type { Lang } from "@/lib/types";
import { getDict } from "@/lib/i18n";

export default function Disclaimer({ lang, compact = false }: { lang: Lang; compact?: boolean }) {
  const t = getDict(lang);
  return (
    <aside role="note" className="rounded-2xl border-2 border-gold-500 bg-gold-300/25 p-4">
      <h2 className="flex items-center gap-2 font-display text-lg font-bold">
        <TriangleAlert aria-hidden className="h-5 w-5 shrink-0" />
        {t.disclaimer.title}
      </h2>
      <p className="mt-2 text-[0.95rem]">{t.disclaimer.text}</p>
      {!compact && (
        <>
          <p className="mt-2 text-[0.95rem] font-medium">{t.disclaimer.confirm}</p>
          <p className="mt-2 text-[0.95rem]">{t.disclaimer.notProvider}</p>
        </>
      )}
      <Link href="/safety" className="mt-2 inline-block text-sm font-semibold text-herb-800 underline">
        {t.disclaimer.readMore}
      </Link>
    </aside>
  );
}
