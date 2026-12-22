import type { Lang } from "@/lib/types";
import { getDict } from "@/lib/i18n";

export default function DemoBanner({ lang }: { lang: Lang }) {
  const t = getDict(lang);
  return (
    <div role="status" className="bg-gold-300 px-4 py-2 text-center text-sm font-bold text-earth-900">
      {t.states.demoMode}
    </div>
  );
}
